
import React, { useMemo, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { RootState, AppDispatch } from '../../store/store';
import { deleteUser, setSort, setSearch } from '../../store/usersSlice';
import { User, SortField } from '../../types';

const UserList: React.FC = () => {
  const { items, loading, searchTerm, sortField, sortOrder } = useSelector((state: RootState) => state.users);
  const dispatch = useDispatch<AppDispatch>();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const filteredAndSortedItems = useMemo(() => {
    let result = [...items].filter(u => 
      `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    result.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      
      if (Array.isArray(aVal) || Array.isArray(bVal)) return 0;
      
      const comparison = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [items, searchTerm, sortField, sortOrder]);

  const totalPages = Math.ceil(filteredAndSortedItems.length / itemsPerPage);
  const paginatedItems = filteredAndSortedItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleSort = (field: SortField) => {
    const isAsc = sortField === field && sortOrder === 'asc';
    dispatch(setSort({ field, order: isAsc ? 'desc' : 'asc' }));
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Вы уверены, что хотите удалить пользователя ${name}?`)) {
      dispatch(deleteUser(id));
      if (paginatedItems.length === 1 && currentPage > 1) {
        setCurrentPage(prev => prev - 1);
      }
    }
  };



  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-6">
        <div className="relative">
          <div className="h-16 w-16 rounded-full border-4 border-slate-100 border-t-indigo-600 animate-spin"></div>
        </div>
        <p className="text-slate-500 font-semibold tracking-tight">Загрузка данных...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="px-8 py-8 border-b border-slate-100 bg-white flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Пользователи</h1>
          <p className="text-slate-500 text-sm mt-1">Управление учетными записями и навыками</p>
        </div>
        
        <div className="relative w-full md:w-80 group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Поиск по имени или email..."
            className="block w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:bg-white ring-1 ring-slate-200 transition-all text-sm outline-none"
            value={searchTerm}
            onChange={(e) => {
              dispatch(setSearch(e.target.value));
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead>
            <tr className="bg-slate-50/50">
              {['id', 'firstName', 'lastName', 'email'].map((f) => (
                <th 
                  key={f}
                  onClick={() => handleSort(f as SortField)}
                  className="px-8 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center">
                    {f === 'id' ? 'ID' : f === 'firstName' ? 'Имя' : f === 'lastName' ? 'Фамилия' : 'Email'}
                  </div>
                </th>
              ))}
              <th className="px-8 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Навыки</th>
              <th className="px-8 py-4 text-right text-[11px] font-bold text-slate-400 uppercase tracking-widest">Действия</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-50">
            {paginatedItems.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50/80 transition-all group">
                <td className="px-8 py-5 whitespace-nowrap text-sm font-bold text-slate-400">#{user.id}</td>
                <td className="px-8 py-5 whitespace-nowrap text-sm font-semibold text-slate-900">{user.firstName}</td>
                <td className="px-8 py-5 whitespace-nowrap text-sm font-semibold text-slate-900">{user.lastName}</td>
                <td className="px-8 py-5 whitespace-nowrap text-sm text-slate-500">{user.email}</td>
                <td className="px-8 py-5 whitespace-nowrap">
                  <div className="flex flex-wrap gap-1.5">
                    {user.skills.map((skill, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 uppercase tracking-wider">
                        {skill}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-8 py-5 whitespace-nowrap text-right">
                  <div className="flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link 
                      to={`/edit/${user.id}`} 
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl shadow-sm border border-transparent hover:border-slate-100 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </Link>
                    <button 
                      onClick={() => handleDelete(user.id, `${user.firstName} ${user.lastName}`)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-xl shadow-sm border border-transparent hover:border-slate-100 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {paginatedItems.length === 0 && (
          <div className="text-center py-20 bg-slate-50/30">
            <p className="text-slate-400 font-medium">Пользователи не найдены</p>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="px-8 py-6 bg-white border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Страница {currentPage} из {totalPages}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 disabled:opacity-30 hover:bg-slate-50 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 disabled:opacity-30 hover:bg-slate-50 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
