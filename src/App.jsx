import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import './App.css';
import PersonalThoughtsPage from './PersonalThoughtsPage';
import RetrieveThoughts from './RetrieveThoughts'; // Assuming you have this component

function App() {
  return (
    <Router>
      <Routes>
        {/* Route for displaying all thoughts */}
        <Route path="/all" element={<RetrieveThoughts />} />

        {/* Route for displaying rants */}
        <Route path="/rants" element={<RetrieveThoughts/>} />
        {/* <Route path="/rants" element={<RetrieveThoughts category="rants" />} /> */}

        {/* Default route */}
        <Route path="/" element={<PersonalThoughtsPage />} />
      </Routes>
    </Router>
  );
}

export default App;
