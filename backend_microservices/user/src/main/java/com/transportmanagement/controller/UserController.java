package com.transportmanagement.controller;

import java.io.IOException;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

import com.transportmanagement.dto.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.lowagie.text.DocumentException;
import com.transportmanagement.resource.UserResource;
import com.transportmanagement.utility.StorageService;

import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequestMapping("api/user")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {

	@Autowired
	private UserResource userResource;

	@Autowired
	private StorageService storageService;

	@Autowired(required = false)
	private JavaMailSender mailSender;

	// Lưu mã reset tạm thời (trong production nên dùng database)
	private static final ConcurrentHashMap<String, String> resetTokens = new ConcurrentHashMap<>();
	private static final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);

	// Các endpoint cũ giữ nguyên...
	@PostMapping("/admin/register")
	@Operation(summary = "Api to register Admin")
	public ResponseEntity registerAdmin(@RequestBody RegisterUserRequestDto request) {
		return userResource.registerAdmin(request);
	}

	@PostMapping("transporter/register")
	@Operation(summary = "Api to register the transporter")
	public ResponseEntity registerUser(@RequestBody RegisterUserRequestDto request) {
		return this.userResource.registerUser(request);
	}

	// Endpoint đăng ký user với role
	@PostMapping("/register")
	@Operation(summary = "Api to register new user with role")
	public ResponseEntity registerNewUser(@RequestBody RegisterUserRequestDto request) {
		return this.userResource.registerNewUser(request);
	}

	// Endpoint quên mật khẩu
	@PostMapping("/forgot-password")
	@Operation(summary = "Api to initiate password reset")
	public ResponseEntity forgotPassword(@RequestBody ForgotPasswordRequestDto request) {
		CommonApiResponse response = new CommonApiResponse();

		try {
			// Kiểm tra user có tồn tại không
			boolean userExists = userResource.checkUserExists(request.getEmailId());
			if (!userExists) {
				response.setSuccess(false);
				response.setResponseMessage("No account found with this email address");
				return ResponseEntity.ok(response);
			}

			// Tạo mã reset 6 số
			String resetToken = String.format("%06d", (int)(Math.random() * 1000000));

			// Lưu token (hết hạn sau 5 phút)
			resetTokens.put(request.getEmailId(), resetToken);
			scheduler.schedule(() -> resetTokens.remove(request.getEmailId()), 5, TimeUnit.MINUTES);

			// Gửi email (nếu có cấu hình)
			if (mailSender != null) {
				sendResetPasswordEmail(request.getEmailId(), resetToken);
			}

			response.setSuccess(true);
			response.setResponseMessage("Reset code sent to your email address. Code: " + resetToken);
			return ResponseEntity.ok(response);

		} catch (Exception e) {
			response.setSuccess(false);
			response.setResponseMessage("Error sending reset email: " + e.getMessage());
			return ResponseEntity.ok(response);
		}
	}

	//Endpoint reset mật khẩu
	@PostMapping("/reset-password")
	@Operation(summary = "Api to reset password with token")
	public ResponseEntity resetPassword(@RequestBody ResetPasswordRequestDto request) {
		CommonApiResponse response = new CommonApiResponse();

		try {
			// Kiểm tra mã reset
			String storedToken = resetTokens.get(request.getEmailId());
			if (storedToken == null || !storedToken.equals(request.getResetCode())) {
				response.setSuccess(false);
				response.setResponseMessage("Invalid or expired reset code");
				return ResponseEntity.ok(response);
			}

			// Reset mật khẩu
			boolean resetSuccess = userResource.resetUserPassword(request.getEmailId(), request.getNewPassword());

			if (resetSuccess) {
				// Xóa token đã dùng
				resetTokens.remove(request.getEmailId());

				response.setSuccess(true);
				response.setResponseMessage("Password reset successfully");
				return ResponseEntity.ok(response);
			} else {
				response.setSuccess(false);
				response.setResponseMessage("Failed to reset password");
				return ResponseEntity.ok(response);
			}

		} catch (Exception e) {
			response.setSuccess(false);
			response.setResponseMessage("Error resetting password: " + e.getMessage());
			return ResponseEntity.ok(response);
		}
	}

	private void sendResetPasswordEmail(String email, String resetToken) {
		try {
			SimpleMailMessage message = new SimpleMailMessage();
			message.setFrom("noreply@transportmanagement.com");
			message.setTo(email);
			message.setSubject("Password Reset Request");
			message.setText("Your password reset code is: " + resetToken +
					"\n\nThis code will expire in 5 minutes." +
					"\n\nIf you didn't request this, please ignore this email.");

			mailSender.send(message);
		} catch (Exception e) {
			System.out.println("Email sending failed: " + e.getMessage());
		}
	}

	@PostMapping("employee/register")
	@Operation(summary = "Api to register the employee")
	public ResponseEntity registerEmployee(EmployeeRegisterRequestDto request) {
		return this.userResource.registerEmployee(request);
	}

	@PostMapping("employee/salary/add")
	@Operation(summary = "Api to add the employee salary")
	public ResponseEntity addEmployeeSalary(EmployeeSalaryRequestDto request) {
		return this.userResource.addEmployeeSalary(request);
	}

	@PutMapping("employee/detail/update")
	@Operation(summary = "Api to update the employee")
	public ResponseEntity updateEmployee(@RequestBody EmployeeUpdateRequestDto request) {
		return this.userResource.updateEmployee(request);
	}

	@PutMapping("employee/document/update")
	@Operation(summary = "Api to update the employee document")
	public ResponseEntity updateEmployeeDocument(EmployeeRegisterRequestDto request) {
		return this.userResource.updateEmployeeDocument(request);
	}

	@PostMapping("login")
	@Operation(summary = "Api to login any User")
	public ResponseEntity login(@RequestBody UserLoginRequest userLoginRequest) {
		return userResource.login(userLoginRequest);
	}

	@GetMapping("/fetch/role-wise")
	@Operation(summary = "Api to get Users By Role")
	public ResponseEntity fetchAllUsersByRole(@RequestParam("role") String role)
			throws JsonProcessingException {
		return userResource.getUsersByRole(role);
	}

	@GetMapping("/fetch/employees")
	@Operation(summary = "Api to get Employee Details")
	public ResponseEntity fetchEmployeeWithRoleAndStatus(@RequestParam("role") String role,
														 @RequestParam("status") String status) throws JsonProcessingException {
		return userResource.getEmployeesByRoleAndStatus(role, status);
	}

	@GetMapping("/fetch/employee-name-wise")
	@Operation(summary = "Api to get Employee by using name")
	public ResponseEntity fetchEmployeeWithName(@RequestParam("name") String name) {
		return userResource.fetchEmployeeWithName(name);
	}

	@GetMapping("/fetch/user-id")
	@Operation(summary = "Api to get User Detail By User Id")
	public ResponseEntity fetchUserById(@RequestParam("userId") int userId) {
		return userResource.getUserById(userId);
	}

	@DeleteMapping("/transporter/delete")
	@Operation(summary = "Api to delete the Transporter")
	public ResponseEntity deleteTransporter(@RequestParam("transporterId") int transporterId) {
		return userResource.deleteTransporter(transporterId);
	}

	@DeleteMapping("/employee/delete")
	@Operation(summary = "Api to delete the Employee")
	public ResponseEntity deleteEmployee(@RequestParam("employeeId") int employeeId) {
		return userResource.deleteEmployee(employeeId);
	}

	@GetMapping("/document/{documentFileName}/download")
	@Operation(summary = "Api for downloading the Employee Resume")
	public ResponseEntity downloadDocumemt(@PathVariable("documentFileName") String documentFileName,
										   HttpServletResponse response) throws DocumentException, IOException {
		return this.userResource.downloadDocumemt(documentFileName, response);
	}

	@GetMapping("/document/{documentFileName}/view")
	@Operation(summary = "API for viewing the document in PDF viewer")
	public ResponseEntity viewDocument(@PathVariable("documentFileName") String documentFileName) {
		Resource resource = storageService.load(documentFileName);
		if (resource == null) {
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF)
				.header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + documentFileName + "\"")
				.body(resource);
	}

	@PutMapping("/update-profile")
	@Operation(summary = "Api to update user profile")
	public ResponseEntity updateUserProfile(@RequestBody UpdateProfileRequestDto request) {
		return userResource.updateUserProfile(request);
	}
}
