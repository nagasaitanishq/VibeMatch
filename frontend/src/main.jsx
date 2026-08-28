import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";

import {
  VibeMatchProvider,
} from "./components/context/VibeMatchContext";

import {
  FavoritesProvider,
} from "./components/context/FavoritesContext";

import {
  AuthProvider,
} from "./components/context/AuthContext";

import "./index.css";


ReactDOM.createRoot(
  document.getElementById("root")
).render(

  <React.StrictMode>

    <BrowserRouter>

      <AuthProvider>

        <VibeMatchProvider>

          <FavoritesProvider>

            <App />

          </FavoritesProvider>

        </VibeMatchProvider>

      </AuthProvider>

    </BrowserRouter>

  </React.StrictMode>

);