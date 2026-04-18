import { configureStore } from '@reduxjs/toolkit'
import productsReducer from './slices/productsSlice'
import shortagesReducer from './slices/shortagesSlice'
import transferReducer from './slices/transferSlice'

export const store = configureStore({
  reducer: {
    products: productsReducer,
    shortages: shortagesReducer,
    transfer: transferReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
