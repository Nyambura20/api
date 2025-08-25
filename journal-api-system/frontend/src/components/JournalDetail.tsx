import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { journalAPI, Journal } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const JournalDetail: React.FC = () => {
  const [journal, setJournal] = useState<Journal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const fetchJournal = useCallback(async (journalId: number) => {
    try {
      const data = await journalAPI.getJournal(journalId);
      setJournal(data);
    } catch (err: any) {
      setError('Failed to load journal entry');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (id) {
      fetchJournal(parseInt(id));
    }
  }, [id, fetchJournal]);

  const handleDelete = async () => {
    if (!journal || !window.confirm('Are you sure you want to delete this journal entry?')) {
      return;
    }

    try {
      await journalAPI.deleteJournal(journal.id);
      navigate('/dashboard');
    } catch (err: any) {
      setError('Failed to delete journal entry');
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

  if (!journal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-pink-800 mb-4">Journal entry not found</h2>
          <Link 
            to="/dashboard"
            className="text-pink-600 hover:text-pink-700 font-medium"
          >
            Return to dashboard
          </Link>
        </div>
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
              <button
                onClick={() => navigate('/dashboard')}
                className="text-pink-600 hover:text-pink-700 mr-4"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-2xl font-bold text-pink-900">Journal Entry</h1>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded mb-6">
            <div className="text-red-700">{error}</div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header with actions */}
          <div className="flex justify-between items-start mb-6 pb-6 border-b border-pink-200">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-pink-900 mb-4">
                {journal.title}
              </h1>
              <div className="text-sm text-pink-600 space-y-1">
                <div>Created: {formatDate(journal.created_at)}</div>
                {journal.updated_at !== journal.created_at && (
                  <div>Updated: {formatDate(journal.updated_at)}</div>
                )}
                <div>Author: {journal.owner}</div>
              </div>
            </div>
            
            <div className="flex space-x-3 ml-6">
              <Link
                to={`/journal/${journal.id}/edit`}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-pink-600 border border-transparent rounded-md hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit
              </Link>
              
              <button
                onClick={handleDelete}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-300 rounded-md hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="prose max-w-none">
            <div className="text-gray-700 leading-relaxed whitespace-pre-wrap text-lg">
              {journal.content}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-pink-200">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-500">
                {journal.content.length} characters
              </div>
              <Link
                to="/dashboard"
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-pink-700 bg-pink-50 border border-pink-300 rounded-md hover:bg-pink-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default JournalDetail;
