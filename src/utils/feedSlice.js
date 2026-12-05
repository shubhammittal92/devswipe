import { createSlice } from "@reduxjs/toolkit";

const feedSlice = createSlice({
  name: "feed",
  initialState: null,
  reducers: {
    addFeed: (state, action) => {
      return action.payload;
    },
    appendFeed: (state, action) => {
      const existing = state || [];
      const existingIds = new Set(existing.map((u) => u._id));
      const incoming = (action.payload || []).filter(
        (u) => !existingIds.has(u._id)
      );
      return [...existing, ...incoming];
    },
    removeUserFromFeed: (state, action) => {
      const newFeed = state.filter((user) => user._id !== action.payload);
      return newFeed;
    },
  },
});

export const { addFeed, appendFeed, removeUserFromFeed } = feedSlice.actions;
export default feedSlice.reducer;
