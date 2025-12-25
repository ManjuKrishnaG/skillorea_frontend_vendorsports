import { Provider, useDispatch } from "react-redux";
import AppRoutes from "./routes/routes";
import store from "./redux/store";
import { useEffect } from "react";
import { renew_session } from "./redux/slice/vendorSlice";
import { AuthProvider } from "./hooks/authController";
import { ToastContainer } from "react-toastify";
import 'bootstrap/dist/css/bootstrap.min.css';


function App() {

  return (
    <Provider store={store}>
      <AuthProvider>
      <AppRoutes />
      <ToastContainer />
      </AuthProvider>
   
    </Provider>

  )

}

export default App;
