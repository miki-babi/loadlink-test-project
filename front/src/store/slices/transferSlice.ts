import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { postTransfer, type TransferPayload } from '../../api/transfer'

export interface TransferDraft {
  product_id: number
  product_name: string
  from_warehouse_id: number
  from_warehouse_name: string
  to_warehouse_id: number
  to_warehouse_name: string
  max_qty: number
}

interface TransferState {
  draft: TransferDraft | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: TransferState = {
  draft: null,
  status: 'idle',
  error: null,
}

export const submitTransfer = createAsyncThunk(
  'transfer/submit',
  (payload: TransferPayload) => postTransfer(payload),
)

const transferSlice = createSlice({
  name: 'transfer',
  initialState,
  reducers: {
    openTransfer(state, action: PayloadAction<TransferDraft>) {
      state.draft = action.payload
      state.status = 'idle'
      state.error = null
    },
    closeTransfer(state) {
      state.draft = null
      state.status = 'idle'
      state.error = null
    },
  },
  extraReducers: builder => {
    builder
      .addCase(submitTransfer.pending, state => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(submitTransfer.fulfilled, state => {
        state.status = 'succeeded'
        state.draft = null
      })
      .addCase(submitTransfer.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message ?? 'Transfer failed'
      })
  },
})

export const { openTransfer, closeTransfer } = transferSlice.actions
export default transferSlice.reducer
