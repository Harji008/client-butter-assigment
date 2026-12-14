import { useState } from 'react';
import './App.css';
const API_BASE_URL = 'http://localhost:4000';
const EMAIL_SUCCESS_MESSAGE = 'Email sent successfully';
const ERROR_FETCHING_STATES = 'Error fetching states';

interface StatesResponse {
  stateName?: string[];
  message?: string;
}

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statesList, setStatesList] = useState<string[]>([]);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Handle search input changes
  const handleSearch = async (searchField: string) => {
    setSearchTerm(searchField);
    if (searchField.length > 0) {
      await getStates(searchField);
    } else {
      setStatesList([]);
      setError(null);
      setSuccess(null);
    }
  };

  // Handle state selection from the dropdown
  const handleStateSelect = async (selectedState: string) => {
    setSelectedState(selectedState);
    await sendEmailOnStateSelection(selectedState);
  }

  // Fetch states from the backend based on the search term
  const getStates = async (searchField: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/states/${searchField}`);
      const data: StatesResponse = await response.json();
      if (!data.stateName?.length) {
        setStatesList([]);
        setError(data.message ?? null);
      } else {
        const filteredStates = data.stateName.slice(0, 7);
        setStatesList(filteredStates);
        setError(null);
        setSuccess(null);
      }
    } catch (error) {
      setError(ERROR_FETCHING_STATES);
    }
  };

  // Send an email when a state is selected
  const sendEmailOnStateSelection = async (state: string | null) => {
    if (state) {
      const response = await fetch(`${API_BASE_URL}/updateStateSelection`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ selectedState: state })
      });
      const data: StatesResponse = await response.json();
      setSuccess(data.message || EMAIL_SUCCESS_MESSAGE);
      return data.message || EMAIL_SUCCESS_MESSAGE;
    }
  }

  return (
    <div className="state-search">
      <input
        type="text"
        aria-label="Search US State"
        placeholder="Search US State"
        value={searchTerm}
        onChange={(e) => handleSearch(e.target.value.trim())}
      />
      {statesList.length > 0 && (
        <select aria-label="Matching states" onChange={(e) => handleStateSelect(e.target.value)}>
          {statesList.map((state, index) => (
            <option key={index} value={state}>{state}</option>
          ))}
        </select>
      )}
      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}
    </div>
  );
}

export default App;
