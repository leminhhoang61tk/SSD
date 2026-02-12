package com.transportmanagement.utility;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;

import org.springframework.stereotype.Component;
import org.springframework.util.FileCopyUtils;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.PostConstruct;

@Component
public class StorageServiceImpl implements StorageService {

	@Value("${com.transportmanagement.image.folder.path}")
	private String BASEPATH;

	@PostConstruct
	public void init() {
		try {
			File baseDir = new File(BASEPATH);
			if (!baseDir.exists()) {
				boolean created = baseDir.mkdirs();
				if (created) {
					System.out.println("INFO: Directory created successfully: " + BASEPATH);
				} else {

					System.err.println("ERROR: Failed to create directory: " + BASEPATH);

				}
			} else {
				System.out.println("INFO: Storage directory already exists: " + BASEPATH);
			}
		} catch (Exception e) {
			System.err.println("ERROR: Exception during storage directory initialization: " + BASEPATH);
			e.printStackTrace();
		}
	}

	@Override
	public List<String> loadAll() {
		File dirPath = new File(BASEPATH);
		if (dirPath.exists() && dirPath.isDirectory()) {
			String[] files = dirPath.list();
			return files != null ? Arrays.asList(files) : List.of();
		}
		return List.of();
	}

	@Override
	public String store(MultipartFile file) {
		if (file.isEmpty()) {
			System.err.println("ERROR: Attempted to store an empty file.");

			return null;
		}

		String ext = "";
		String originalFilename = file.getOriginalFilename();
		if (originalFilename != null && originalFilename.contains(".")) {
			ext = originalFilename.substring(originalFilename.lastIndexOf("."));
		}

		String fileName = UUID.randomUUID().toString().replaceAll("-", "") + ext;
		File filePath = new File(BASEPATH, fileName);

		try (FileOutputStream out = new FileOutputStream(filePath)) {
			FileCopyUtils.copy(file.getInputStream(), out);
			System.out.println("INFO: File stored successfully: " + filePath.getAbsolutePath());
			return fileName;
		} catch (IOException e) { // Bắt cụ thể IOException
			System.err.println("ERROR: Failed to store file " + fileName);
			e.printStackTrace();

		}
		return null;
	}

	@Override
	public Resource load(String fileName) {
		File filePath = new File(BASEPATH, fileName);
		if (filePath.exists() && filePath.isFile()) {
			return new FileSystemResource(filePath);
		}
		System.err.println("WARN: File not found or is not a file: " + filePath.getAbsolutePath());
		return null;
	}

	@Override
	public void delete(String fileName) {
		File filePath = new File(BASEPATH, fileName);
		if (filePath.exists() && filePath.isFile()) {
			if (filePath.delete()) {
				System.out.println("INFO: File deleted successfully: " + filePath.getAbsolutePath());
			} else {
				System.err.println("ERROR: Failed to delete file: " + filePath.getAbsolutePath());
			}
		} else {
			System.err.println("WARN: File to delete not found or is not a file: " + filePath.getAbsolutePath());
		}
	}
}