import '@fontsource-variable/inter/index.css'
import '@fontsource/outfit/latin-700.css'
import { studio } from './studioPlayer.ts'

const start = Number(new URLSearchParams(location.search).get('clip')) - 1
const campus = () => location.assign('/?lesson=marketing')
document.querySelector('main')!.append(studio({ back: campus, leave: campus, start }))
