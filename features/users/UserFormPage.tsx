
import React, { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { RootState, AppDispatch } from '../../store/store';
import { addUser, updateUser } from '../../store/usersSlice';
import { UserFormData } from '../../types';

const UserFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const isEditMode = !!id;
  const existingUser = useSelector((state: RootState) => 
    state.users.items.find(u => u.id === id)
  );

  const {register,control,handleSubmit,setValue,formState: { errors },} = useForm<UserFormData>({
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      skills: [{ value: 'React' }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "skills"
  });

  useEffect(() => {
    if (isEditMode && existingUser) {
      setValue('firstName', existingUser.firstName);
      setValue('lastName', existingUser.lastName);
      setValue('email', existingUser.email);
      setValue('skills', existingUser.skills.map(s => ({ value: s })));
    }
  }, [isEditMode, existingUser, setValue]);

  const onSubmit = (data: UserFormData) => {
    const formattedSkills = data.skills.map(s => s.value).filter(s => s.trim() !== '');
    
    if (isEditMode && existingUser) {
      dispatch(updateUser({
        ...existingUser,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        skills: formattedSkills,
      }));
    } else {
      dispatch(addUser({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        skills: formattedSkills,
      }));
    }
    navigate('/');
  };

  const inputClasses = (error?: any) => `
    block w-full px-5 py-3.5 bg-slate-50 border rounded-2xl outline-none transition-all duration-200 text-slate-900 placeholder:text-slate-400
    ${error ? 'border-rose-200 bg-rose-50/30 focus:ring-4 focus:ring-rose-500/10' : 'border-slate-200 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500'}
  `;

  return (
    <div className="max-w-2xl mx-auto py-16 px-10">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {isEditMode ? 'Редактирование профиля' : 'Новый пользователь'}
        </h2>
        <p className="text-slate-500 mt-2 font-medium">Заполните данные для {isEditMode ? 'обновления' : 'создания'} аккаунта</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Имя</label>
            <input
              {...register('firstName', { required: 'Введите имя' })}
              className={inputClasses(errors.firstName)}
              placeholder="Алихан"
            />
            {errors.firstName && <p className="text-xs font-semibold text-rose-500 ml-1">{errors.firstName.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Фамилия</label>
            <input
              {...register('lastName', { required: 'Введите фамилию' })}
              className={inputClasses(errors.lastName)}
              placeholder="Омаров"
            />
            {errors.lastName && <p className="text-xs font-semibold text-rose-500 ml-1">{errors.lastName.message}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Электронная почта</label>
          <input
            {...register('email', { 
              required: 'Введите email',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Некорректный формат email"
              }
            })}
            className={inputClasses(errors.email)}
            placeholder="example@mail.kz"
          />
          {errors.email && <p className="text-xs font-semibold text-rose-500 ml-1">{errors.email.message}</p>}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Навыки и экспертиза</label>
            <button
              type="button"
              onClick={() => append({ value: '' })}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Добавить
            </button>
          </div>
          
          <div className="space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
                <div className="flex-grow">
                  <input
                    {...register(`skills.${index}.value` as const, { required: true })}
                    className={inputClasses(errors.skills?.[index]?.value)}
                    placeholder="Например: TypeScript"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="p-3.5 text-slate-400 hover:text-rose-600 bg-slate-50 hover:bg-rose-50 rounded-2xl transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-8 py-3.5 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors"
          >
            Отмена
          </button>
          <button
            type="submit"
            className="px-10 py-3.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-full font-bold shadow-xl shadow-indigo-100 transition-all transform hover:-translate-y-0.5 active:scale-95"
          >
            {isEditMode ? 'Обновить профиль' : 'Создать аккаунт'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserFormPage;
