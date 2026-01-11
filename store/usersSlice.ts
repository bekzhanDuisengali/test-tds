
import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { User, SortField, SortOrder } from '../types';

interface UsersState {
  items: User[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  sortField: SortField;
  sortOrder: SortOrder;
}

const initialState: UsersState = {
  items: [],
  loading: false,
  error: null,
  searchTerm: '',
  sortField: 'registrationDate',
  sortOrder: 'desc',
};

const FIRST_NAMES = [
  'Алихан', 'Айзере', 'Нурислам', 'Раяна', 'Амир', 
  'Медина', 'Алинур', 'Айлин', 'Ерасыл', 'Аяла'
];

const LAST_NAMES = [
  'Омаров', 'Ахметова', 'Смагулов', 'Ибрагимова', 'Касымов',
  'Берікқалиева', 'Мусаев', 'Болатбекова', 'Амангельды', 'Жумабаева'
];

const transliterate = (text: string) => {
  const map: Record<string, string> = {
    'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'zh',
    'з':'z','и':'i','й':'j','к':'k','л':'l','м':'m','н':'n','о':'o',
    'п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'kh','ц':'ts',
    'ч':'ch','ш':'sh','щ':'sch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu',
    'я':'ya',
    'ә':'a','ғ':'g','қ':'k','ң':'n','ө':'o','ұ':'u','ү':'u','і':'i',
  };

  return text
    .split('')
    .map((char) => {
      const c = char.toLowerCase();
      return map[c] ?? c;
    })
    .join('');
};


export const fetchUsers = createAsyncThunk('users/fetchUsers', async () => {
  await new Promise(resolve => setTimeout(resolve, 800));
  
  const enrichedUsers: User[] = Array.from({ length: 10 }).map((_, index) => {
    const firstName = FIRST_NAMES[index % FIRST_NAMES.length];
    const lastName = LAST_NAMES[index % LAST_NAMES.length];
    const emailPrefix = `${transliterate(firstName)}.${transliterate(lastName)}`;
    
    return {
      id: (index + 1).toString(),
      firstName,
      lastName,
      email: `${emailPrefix}@mail.kz`,
      skills: ['React', 'TypeScript', 'JavaScript', 'Node.js', 'PostgreSQL'].slice(0, Math.floor(Math.random() * 4) + 1),
      registrationDate: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString().split('T')[0],
    };
  });
  
  return enrichedUsers;
});

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    addUser: (state, action: PayloadAction<Omit<User, 'id' | 'registrationDate'>>) => {
      const newUser: User = {
        ...action.payload,
        id: (state.items.length > 0 ? Math.max(...state.items.map(u => parseInt(u.id))) + 1 : 1).toString(),
        registrationDate: new Date().toISOString().split('T')[0],
      };
      state.items.unshift(newUser);
    },
    updateUser: (state, action: PayloadAction<User>) => {
      const index = state.items.findIndex(u => u.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    deleteUser: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(u => u.id !== action.payload);
    },
    setSort: (state, action: PayloadAction<{ field: SortField; order: SortOrder }>) => {
      state.sortField = action.payload.field;
      state.sortOrder = action.payload.order;
    },
    setSearch: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch users';
      });
  },
});

export const { addUser, updateUser, deleteUser, setSort, setSearch } = usersSlice.actions;
export default usersSlice.reducer;
