import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, logout } from "../../api/services/authService";
import LoginForm from "../../components/LoginPage/LoginForm";
import ForceChangePasswordModal from "../../components/LoginPage/ForceChangePasswordModal";

const LoginPage = () => {
  const navigate = useNavigate();
  const [mustChangeContext, setMustChangeContext] = useState(null);

  const handleLogin = async (role, identifier, password) => {
    const data = await login(role, identifier, password);

    if (data?.user?.must_change_password) {
      setMustChangeContext({
        tempPassword: password,
        userName: data.user.name || identifier,
      });
      return;
    }

    navigate("/home");
  };

  const handlePasswordChanged = () => {
    setMustChangeContext(null);
    navigate("/home");
  };

  const handleCancelForceChange = () => {
    logout();
    setMustChangeContext(null);
  };

  return (
    <div className="h-screen flex items-center justify-center bg-first-blue">
      <LoginForm onSubmit={handleLogin} />

      <ForceChangePasswordModal
        isOpen={Boolean(mustChangeContext)}
        tempPassword={mustChangeContext?.tempPassword || ""}
        userName={mustChangeContext?.userName || ""}
        onSuccess={handlePasswordChanged}
        onCancel={handleCancelForceChange}
      />
    </div>
  );
};

export default LoginPage;
