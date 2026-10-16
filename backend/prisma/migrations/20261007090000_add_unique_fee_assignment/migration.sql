ALTER TABLE "Fee"
ADD CONSTRAINT "Fee_studentId_categoryId_academicYearId_branchId_key"
UNIQUE ("studentId", "categoryId", "academicYearId", "branchId");