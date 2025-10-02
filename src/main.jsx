import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App.jsx";
import ThankYou from "./ThankYou.jsx";

const router = createBrowserRouter([
  { path: "/", element: <App /> },
  { path: "/thankyou", element: <ThankYou /> },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);