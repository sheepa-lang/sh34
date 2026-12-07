> **DEMONSTRATION MATERIAL** - Original sample content for practice. Not official VJCET or university material.

# Memory Management

## Contiguous allocation
First fit, best fit and worst fit; suffers from **external fragmentation**.

## Paging
Memory is split into fixed-size **frames** and programs into **pages**. A page table maps page number to frame number. Removes external fragmentation but may leave internal fragmentation.

Logical address = page number + offset.

## Virtual memory
Only needed pages are kept in RAM. A **page fault** loads a missing page from disk.

## Page replacement
FIFO, LRU and Optimal. Belady's anomaly can occur with FIFO.
