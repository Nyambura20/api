import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { journalAPI, Journal } from '../services/api';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const [journals, setJournals] = useState<Journal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { user, logout } = useAuth();

  useEffect(() => {
    fetchJournals();
  }, []);

  const fetchJournals = async () => {
    try {
      const data = await journalAPI.getJournals();
      setJournals(data);
    } catch (err: any) {
      setError('Failed to load journals');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this journal entry?')) {
      try {
        await journalAPI.deleteJournal(id);
        setJournals(journals.filter(journal => journal.id !== id));
      } catch (err: any) {
        setError('Failed to delete journal');
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-pink-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-pink-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-pink-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-pink-900">Journal App</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-pink-800">Welcome, {user?.username}!</span>
              <button
                onClick={logout}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Action Bar */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-pink-900">My Journal Entries</h2>
            <p className="text-pink-600 mt-1">
              {journals.length} {journals.length === 1 ? 'entry' : 'entries'}
            </p>
          </div>
          <Link
            to="/journal/new"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition-colors shadow-lg"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Entry
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded mb-6">
            <div className="text-red-700">{error}</div>
          </div>
        )}

        {/* Journal Entries */}
        {journals.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 text-pink-300">
              <svg fill="currentColor" viewBox="0 0 24 24">
                <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-pink-800 mb-2">No journal entries yet</h3>
            <p className="text-pink-600 mb-6">Start documenting your thoughts and experiences.</p>
            <Link
              to="/journal/new"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition-colors"
            >
              Create your first entry
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {journals.map((journal) => (
              <div
                key={journal.id}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border border-pink-200 overflow-hidden"
              >
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-pink-900 mb-2 line-clamp-2">
                    {journal.title}
                  </h3>
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {journal.content.length > 100 
                      ? `${journal.content.substring(0, 100)}...` 
                      : journal.content
                    }
                  </p>
                  <div className="text-sm text-pink-600 mb-4">
                    Created: {formatDate(journal.created_at)}
                    {journal.updated_at !== journal.created_at && (
                      <div>Updated: {formatDate(journal.updated_at)}</div>
                    )}
                  </div>
                  
                  <div className="flex space-x-3">
                    <Link
                      to={`/journal/${journal.id}`}
                      className="flex-1 text-center px-4 py-2 text-sm font-medium text-pink-700 bg-pink-50 border border-pink-300 rounded-md hover:bg-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-500 transition-colors"
                    >
                      View
                    </Link>
                    <Link
                      to={`/journal/${journal.id}/edit`}
                      className="flex-1 text-center px-4 py-2 text-sm font-medium text-white bg-pink-600 border border-transparent rounded-md hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-pink-500 transition-colors"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(journal.id)}
                      className="px-4 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-300 rounded-md hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
