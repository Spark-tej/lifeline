import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  token: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      localStorage.setItem("lifelink_user", JSON.stringify(user));
      localStorage.setItem("lifelink_token", token);
    },
    clearCredentials: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem("lifelink_user");
      localStorage.removeItem("lifelink_token");
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem("lifelink_user");
      localStorage.removeItem("lifelink_token");
    },
  },
});

export const { setCredentials, clearCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
