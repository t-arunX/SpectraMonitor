package com.spectramonitor.services;

import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.*;
import java.nio.file.attribute.FileTime;
import java.util.zip.GZIPOutputStream;

@Service
public class CompressionService {

    /**
     * Compress the given file to file.gz and remove original.
     * Uses streaming GZIP to avoid high memory.
     */
    public void compressAndRemoveOriginal(File src) throws IOException {
        Path srcPath = src.toPath();
        Path gzPath = Paths.get(srcPath.toString() + ".gz");

        try (InputStream in = Files.newInputStream(srcPath);
             OutputStream fout = Files.newOutputStream(gzPath, StandardOpenOption.CREATE_NEW);
             BufferedOutputStream out = new BufferedOutputStream(new GZIPOutputStream(fout))) {

            byte[] buffer = new byte[1024 * 64];
            int read;
            while ((read = in.read(buffer)) != -1) {
                out.write(buffer, 0, read);
            }
        }

        // set gz file modified time to original file's last modified time (preserve)
        FileTime ft = Files.getLastModifiedTime(srcPath);
        Files.setLastModifiedTime(gzPath, ft);

        // remove original file once compressed successfully
        Files.deleteIfExists(srcPath);
    }
}
