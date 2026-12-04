package com.example.area_backend.TableDb.Credentials;

import java.security.NoSuchAlgorithmException;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.area_backend.Hash;
import com.example.area_backend.TableDb.Users.UsersRepo;
import com.example.area_backend.TableDb.Users.UsersTable;

@Service
public class CredentialsService
{
    private CredentialsTable credentialsTable;
    private Optional<CredentialsTable> existingCredential;
    @Autowired
    private CredentialsRepo credentialsRepo;
    @Autowired
    private UsersRepo usersRepo;

    public enum PasswordChangeResult { OK, INVALID, NOT_FOUND, WRONG_PASSWORD }

    public List<CredentialsTable> getAllCredentials()
    {
        return this.credentialsRepo.findAll();
    }

    public Optional<CredentialsTable> getCredentialById(Long id)
    {
        this.existingCredential = this.credentialsRepo.findById(id);
        if (this.existingCredential.isPresent()){
            return this.existingCredential;
        }
        System.err.println("Credential with id: " + id +  " doesn't exist");
        return Optional.ofNullable(null);
    }

    public Optional<CredentialsTable> saveCredential(CredentialsTable credential)
    {
        try {
            this.credentialsTable = this.credentialsRepo.save(credential);
        } catch (Exception e) {
            System.err.println(e);
            return Optional.ofNullable(null);
        }

        System.out.println("Credential with id: " + this.credentialsTable.getId() +  " saved successfully");
        return Optional.of(this.credentialsTable);
    }

    public Optional<CredentialsTable> updateCredential(CredentialsTable credential)
    {
        try {
            this.existingCredential = this.credentialsRepo.findById(credential.getId());
            if (!this.existingCredential.isPresent()) {
                System.err.println("Credential with id: " + credential.getId() +  " not found");
                return Optional.ofNullable(null);
            }
            this.credentialsTable = this.credentialsRepo.save(credential);
        } catch (Exception e) {
            System.err.println(e);
            return Optional.ofNullable(null);
        }
        System.out.println("Credential with id: " + this.credentialsTable.getId() +  " updated successfully");
        return Optional.of(this.credentialsTable);
    }

    public PasswordChangeResult changePassword(Long userId, String currentPassword, String newPassword)
    {
        if (currentPassword == null || newPassword == null || newPassword.length() < 5) {
            return PasswordChangeResult.INVALID;
        }
        Optional<UsersTable> user = this.usersRepo.findById(userId);
        if (!user.isPresent()) {
            return PasswordChangeResult.NOT_FOUND;
        }
        Optional<CredentialsTable> credential = this.credentialsRepo.findByUsersTable(user.get());
        if (!credential.isPresent()) {
            return PasswordChangeResult.NOT_FOUND;
        }
        try {
            if (!new Hash().isSame(currentPassword, credential.get().getPassword(), credential.get().getSalt())) {
                return PasswordChangeResult.WRONG_PASSWORD;
            }
        } catch (NoSuchAlgorithmException e) {
            System.err.println(e);
            return PasswordChangeResult.INVALID;
        }
        credential.get().setPassword(newPassword);
        this.credentialsRepo.save(credential.get());
        return PasswordChangeResult.OK;
    }

    public void syncEmail(UsersTable user)
    {
        Optional<CredentialsTable> credential = this.credentialsRepo.findByUsersTable(user);
        if (credential.isPresent() && !user.getEmail().equals(credential.get().getEmail())) {
            credential.get().setEmail(user.getEmail());
            this.credentialsRepo.save(credential.get());
        }
    }

    public void deleteCredentialById(Long id)
    {
        try {
            this.credentialsRepo.deleteById(id);
        } catch (Exception e) {
            System.err.println(e);
        }
    }
}
