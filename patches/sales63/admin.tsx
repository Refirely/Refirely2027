import React from 'react'
import {createRoot} from 'react-dom/client'
import {SalesPath,readEvents} from '../Release55/src/components/SalesPath'
Object.assign(window,{readEvents})
createRoot(document.getElementById('root')!).render(<SalesPath demo/>)
