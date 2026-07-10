import React from "react";
import { Route, Switch, Redirect } from "wouter";

import { useAuth } from "./contexts/AuthContext";

import Splash from "./pages/Splash";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Wizard from "./pages/Wizard";

import MainLayout from "./pages/MainLayout";
import StageMode from "./pages/StageMode";
import Backstage from "./pages/Backstage";
import SongEditor from "./pages/SongEditor";

function ProtectedApp() {
  const { user, loading } = useAuth();

  if (loading) {
    return <Splash />;
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  return <MainLayout />;
}

export default function App(): React.JSX.Element {
  return (
    <Switch>

      {/* Auth */}
      <Route path="/splash" component={Splash} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/wizard" component={Wizard} />

      {/* Protected */}
      <Route path="/" component={ProtectedApp} />
      <Route path="/library" component={ProtectedApp} />
      <Route path="/settings" component={ProtectedApp} />

      {/* Stage */}
      <Route path="/backstage" component={Backstage} />
      <Route path="/stage" component={StageMode} />

      {/* Song */}
      <Route path="/add-song" component={SongEditor} />
      <Route path="/edit-song/:id" component={SongEditor} />

      <Route>
        <Redirect to="/splash" />
      </Route>

    </Switch>
  );
}