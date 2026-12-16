import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";

type CachedValue = { data: unknown; updatedAt: number };
type ApiCacheState = { entries: Record<string, CachedValue> };

const apiCacheSlice = createSlice({
  name: "apiCache",
  initialState: { entries: {} } as ApiCacheState,
  reducers: {
    setApiCacheEntry(state, action: PayloadAction<{ key: string; data: unknown }>) {
      state.entries[action.payload.key] = { data: action.payload.data, updatedAt: Date.now() };
    },
    clearApiCache(state) {
      state.entries = {};
    },
  },
});

export const { setApiCacheEntry, clearApiCache } = apiCacheSlice.actions;

export const store = configureStore({
  reducer: { apiCache: apiCacheSlice.reducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
