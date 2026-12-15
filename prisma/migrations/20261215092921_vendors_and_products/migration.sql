-- AlterTable
ALTER TABLE "Offer" ADD COLUMN     "vendorId" TEXT;

-- AlterTable
ALTER TABLE "ProductImage" ALTER COLUMN "publicId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Vendor" ADD COLUMN     "bannerPublicId" TEXT,
ADD COLUMN     "documentPublicId" TEXT,
ADD COLUMN     "logoPublicId" TEXT;

-- AddForeignKey
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;
