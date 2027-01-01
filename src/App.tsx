import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Colors from './pages/Colors'
import Typography from './pages/Typography'
import Spacing from './pages/Spacing'
import Branding from './pages/Branding'
import Merchandise from './pages/Merchandise'
import Draw from './pages/Draw'
import Storybook from './pages/Storybook'
import './App.css'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/colors" element={<Colors />} />
        <Route path="/typography" element={<Typography />} />
        <Route path="/spacing" element={<Spacing />} />
        <Route path="/branding" element={<Branding />} />
        <Route path="/merchandise" element={<Merchandise />} />
        <Route path="/draw" element={<Draw />} />
        <Route path="/components" element={<Storybook />} />
      </Routes>
    </Layout>
  )
}

export default App
