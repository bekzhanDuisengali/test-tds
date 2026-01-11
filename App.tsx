
import React, { useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { AppDispatch } from './store/store';
import { fetchUsers } from './store/usersSlice';
import UserList from './features/users/UserList';
import UserFormPage from './features/users/UserFormPage';

const App: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans antialiased">
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-bold tracking-tight text-slate-900">
                Система управления
              </Link>
            </div>
            
            <div className="flex items-center space-x-6">
              <Link 
                to="/" 
                className={`text-sm font-semibold transition-all duration-200 ${location.pathname === '/' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Главная
              </Link>
              <Link 
                to="/add" 
                className="inline-flex items-center px-6 py-2.5 text-sm font-bold rounded-full text-white bg-slate-900 hover:bg-indigo-600 shadow-sm transition-all duration-300 transform hover:-translate-y-0.5"
              >
                Добавить пользователя
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow max-w-6xl mx-auto w-full px-6 py-12">
        <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <Routes>
            <Route path="/" element={<UserList />} />
            <Route path="/add" element={<UserFormPage />} />
            <Route path="/edit/:id" element={<UserFormPage />} />
          </Routes>
        </div>
      </main>

    
    </div>
  );
};

export default App;
