# Splits only: lineage is a tree in the MVP

Packages are created only by splitting a batch or another package, so every lineage is a tree with one source batch at the root. Merging (a collector combining stock from several batches) would make lineage a DAG with several origins per package. That is required for the final platform, but it is deferred here to keep the landing's lineage animation and the verification page unambiguous. The closing section states this limitation.
