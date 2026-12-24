import { randomUUID } from 'node:crypto';

// Simulation prices in US cents. Only the server selects the terms.
export const plans = { portugal: 999, monthly: 1499, annual: 9900 };
export const editions = Array.from({length: 7}, (_, i) => 'portugal-v' + (i + 1));
export function anniversary(start, months) {
  const d = new Date(start);
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + months + 1, 0);
  d.setUTCDate(Math.min(day, d.getUTCDate()));
  return d.getTime();
}

export function requireThat(condition, message = 'Access denied') {
  if (!condition) throw new Error(message);
}

// Each instance belongs to one authenticated UID. Mutations run synchronously
// in one process. A deployed service would require durable transactions.
export class Account {
  now = Date.UTC(2028, 0, 31);
  orders = new Map();
  library = new Map();
  countryEnd = 0;
  subscription = null;
  settings = { monthly:1, annual:1, promo:0 };
  claimed = false;

  claim() {
    requireThat(this.status().canClaim);
    this.claimed = true;
    this.subscription = {plan:'complimentary', start:this.now, end:this.now+(this.settings.days ?? 90)*86400000, cancelled:true};
  }

  upgrade() {
    requireThat(this.status().canUpgrade);
    this.subscription.upgrade = true;
    this.subscription.nextAllowance = this.settings.annualCredits ?? 5;
    this.subscription.cancelled = false;
  }

  status() {
    const s = this.subscription;
    const active = s && this.now < s.end;
    let reset = null;
    if (active && s.plan === 'complimentary') reset = s.end;
    else if (active) {
      let month = 1;
      while (anniversary(s.start, month) <= this.now) month++;
      reset = Math.min(anniversary(s.start, month), s.end);
    }
    const spent = [...this.library.values()].filter(item => item.period === reset && reset !== null).length;
    return {
      now: this.now, countryEnd: this.countryEnd,
      access: Boolean(active || this.now < this.countryEnd),
      plan: active ? s.plan : null, end: s?.end, cancelled: s?.cancelled,
      canClaim: Boolean(!active && this.settings.promo && this.eligible && !this.claimed),
      canUpgrade: Boolean(active && s.plan==='monthly' && !s.cancelled && !s.upgrade && this.settings.annual),
      upgrading: Boolean(active && s.upgrade),
      credits: active && s.plan !== 'complimentary' ? (s.allowance ?? (s.plan === 'annual' ? 5 : 3)) - spent : 0, reset,
      library: [...this.library.keys()]
    };
  }

  check(plan) {
    requireThat(Object.hasOwn(plans, plan), 'Unknown product');
    requireThat(this.settings[plan] ?? (plan === 'portugal'));
    requireThat(plan === 'portugal' ? this.now >= this.countryEnd : !this.status().plan || this.status().plan==='complimentary',
      'Already active');
  }

  order(plan) {
    this.check(plan);
    const id = randomUUID();
    this.orders.set(id, {plan, amount: this.settings[plan+'Price'] ?? plans[plan], allowance:this.settings[plan+'Credits'], currency: 'USD', expires: this.now + 900000});
    return id;
  }

  // Called exclusively by the local simulated processor.
  capture(id, amount, currency, render) {
    const order = this.orders.get(id);
    requireThat(order && order.amount === amount && order.currency === currency);
    if (order.done) return;
    requireThat(this.now < order.expires, 'Order expired');
    this.check(order.plan);
    if (order.plan === 'portugal') {
      if (!this.library.has(editions[0])) this.issue(editions[0], null, render);
      this.countryEnd = anniversary(this.now, 12);
    } else {
      this.subscription = {plan: order.plan, allowance:order.allowance, start: this.now,
        end: anniversary(this.now, order.plan === 'annual' ? 12 : 1), cancelled: false};
    }
    order.done = true;
  }

  issue(edition, period, render) {
    const bytes = render(edition);
    requireThat(bytes?.length > 0, 'File unavailable');
    this.library.set(edition, {period, bytes});
  }

  redeem(edition, render) {
    requireThat(editions.includes(edition));
    if (this.library.has(edition)) return;
    const {credits, reset} = this.status();
    requireThat(credits > 0, 'No available credits');
    this.issue(edition, reset, render);
  }

  cancel() {
    requireThat(this.status().plan);
    this.subscription.upgrade = false;
    this.subscription.cancelled = true;
  }

  advance() {
    const {reset, end, now, countryEnd} = this.status();
    const next = Math.min(reset || Infinity, countryEnd > now ? countryEnd : Infinity);
    requireThat(Number.isFinite(next), 'No future boundary');
    this.now = next;
    if (next === end && !this.subscription.cancelled) {
      // Simulate a successful recurring charge anchored on the original day.
      const s = this.subscription;
      if (s.upgrade) {
        this.subscription = {plan:'annual', allowance:s.nextAllowance, start:next, end:anniversary(next,12), cancelled:false};
        return;
      }
      const step = s.plan === 'annual' ? 12 : 1;
      s.months = (s.months || step) + step;
      s.end = anniversary(s.start, s.months);
    }
  }
}
