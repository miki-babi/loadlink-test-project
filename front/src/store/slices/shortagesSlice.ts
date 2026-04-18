import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { fetchShortages, type ShortageRow } from '../../api/report'

interface ShortagesState {
  items: ShortageRow[]
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: ShortagesState = {
  items: [],
  status: 'idle',
  error: null,
}

export const loadShortages = createAsyncThunk('shortages/load', () =>
  fetchShortages(),
)

const shortagesSlice = createSlice({
  name: 'shortages',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(loadShortages.pending, state => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadShortages.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(loadShortages.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message ?? 'Failed to load shortages'
      })
  },
})

export default shortagesSlice.reducer
