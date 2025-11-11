import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import jobsReducer from "../features/jobs/jobsSlice";
 

import candidateReducer from "../features/candidate/candidateSlice"; // ✅ add this




const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobsReducer,
    candidate: candidateReducer,           // ✅ register here
  },
});

 
export default store;