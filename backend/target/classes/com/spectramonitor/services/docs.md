## 1. How it all works (flow)

* Your application continuously appends to **`logs/active.log`** (this is the file all writers should use).

* **LogRotationService** periodically checks size thresholds or triggers at midnight and atomically moves  
  `active.log → YYYY-MM-DD.log`.  
  A new `active.log` is created immediately.

* **IndexBuilder** runs on the rotated file and writes  
   `YYYY-MM-DD.log.idx`  
  containing entries in the format:  
  `ISO_TIMESTAMP | BYTE_OFFSET`.

* **CompressionService** gzips the rotated file to  
  `YYYY-MM-DD.log.gz`  
  and removes the original `.log`.  
  The `.idx` file remains (it references byte offsets from the *uncompressed* file).

  Since compressed (`.gz`) logs are not seekable, you must either:
  - keep an uncompressed copy for active queries, OR
  - always build the index *before* compression (**recommended**).  
    When reading `.gz`, you must decompress before seeking or keep a small uncompressed version for indexing.

* **LogsFromFilesService** uses `.idx` to perform  
  `RandomAccessFile.seek(offset)`  
  and then streams the corresponding lines as needed.



## 2. Important practical notes & caveats

* **Index vs Compression**  
  Indexing must occur **before** compression.  
  `.idx` stores byte offsets for the raw, uncompressed `.log`.  
  Since gzip does not support efficient random-access, options include:

  * keep the uncompressed `.log` for N days (fast queries; compress only older logs)
  * OR maintain an index of compressed chunks (complex)
  * OR decompress `.gz` to a temp file on demand (slow)

* **Atomic move**  
  `Files.move(..., ATOMIC_MOVE)` works only when the source and target are on the *same filesystem*.  
  If atomic move is not supported, fallback to:
  - non-atomic move, or
  - copy → delete

* **File write concurrency**  
  Writers continue appending to `active.log` while rotation happens.  
  Many operating systems safely support moving files that are currently open,  
  but you should test this behavior on your production host.

* **Index steps**  
  `indexStepLines = 1000` is a good default.  
  Tune this based on:
  - average line size
  - index file size
  - desired seek accuracy

* **Benchmarking**  
  Run benchmarks on realistic hardware (SSD vs HDD).  
  This helps determine:
  - rotation thresholds
  - index step size
  - compression strategy



## 3. Performance expectations / Benchmarks (guidance)

* Use **LogBenchmarkService** to measure performance on your actual hardware.

* Typical numbers on modern SSDs (approximate):

  * **Read + simple parse:** 4–10 million lines/sec (tiny lines; lower-level tools may be faster)
  * **Java buffered read + light parse:** 1M–3M lines/sec depending on CPU and line length
  * **ISO timestamp parsing:** significantly slows throughput — do it lazily when possible
  * **Index builder (500MB, 1k-step):** ~1–6 seconds on SSD (depends on CPU & I/O speed)
  * **Gzip compression (500MB):** ~3–12 seconds (compression-level & CPU dependent)



## ~ further optimization for faster load times

* Convert the index format to **binary** for faster loading and smaller footprint.
* Implement a read-path that **auto-decompresses `.gz`** files and remaps offsets.
* Add **remote storage** (S3 or similar) for older archives + lifecycle/retention policies.
* Expose **Prometheus metrics** for rotation time, index-building time, and compression duration.
