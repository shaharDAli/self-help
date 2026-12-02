import { Link, Route, Routes } from 'react-router-dom'
import './App.css'
import TopicsPage from './pages/TopicsPage.jsx'
import TopicPage from './pages/TopicPage.jsx'
import TaskboardHeader from './components/TaskboardHeader.jsx'
import { LadderIcon } from './components/Icons.jsx'

function App() {
  return (
    <>
      <header className="app-header">
        <div className="container app-header-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <LadderIcon />
            </span>
            <span className="brand-name">self-help</span>
          </Link>
          <span className="tagline">track the ladder, log the rules</span>
          <TaskboardHeader />
        </div>
      </header>

      <main className="container page">
        <Routes>
          <Route path="/" element={<TopicsPage />} />
          <Route path="/topics/:topicId" element={<TopicPage />} />
        </Routes>
      </main>
    </>
  )
}

export default App
