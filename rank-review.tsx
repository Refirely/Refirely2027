import {LifeExplore} from "./src/components/LifeExplore"
import React from 'react'
import {createRoot} from 'react-dom/client'
import {RankingBoard} from './src/components/DestinationFit'
createRoot(document.getElementById('app')!).render(<><LifeExplore/><RankingBoard/></>)
