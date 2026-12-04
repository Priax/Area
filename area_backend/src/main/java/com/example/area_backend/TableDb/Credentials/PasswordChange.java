package com.example.area_backend.TableDb.Credentials;

public class PasswordChange
{
    private String currentPassword;
    private String newPassword;

    public PasswordChange()
    {
    }

    public String getCurrentPassword()
    {
        return (this.currentPassword);
    }

    public void setCurrentPassword(String currentPassword)
    {
        this.currentPassword = currentPassword;
    }

    public String getNewPassword()
    {
        return (this.newPassword);
    }

    public void setNewPassword(String newPassword)
    {
        this.newPassword = newPassword;
    }
}
