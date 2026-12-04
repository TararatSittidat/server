
import prisma from "../config/prisma.js";

// เพิ่มสินค้า
export const createProduct = async (req, res) => {
  try {
    const {
      categoryID,
      productName,
      description,
      price,
      stock,
      imageUrl
    } = req.body;

    if (
      !productName ||
      typeof productName !== "string" ||
      !productName.trim()
    ) {
      return res.status(400).json({
        message: "กรุณาระบุชื่อสินค้า"
      });
    }

    const parsedCategoryID = Number(categoryID);
    const parsedStock = Number(stock);
    const parsedPrice = Number(price);

    if (!Number.isInteger(parsedCategoryID) || parsedCategoryID <= 0) {
      return res.status(400).json({
        message: "categoryID ไม่ถูกต้อง"
      });
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        message: "ราคาสินค้าต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป"
      });
    }

    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return res.status(400).json({
        message: "จำนวนสินค้าต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป"
      });
    }

    if (
      (description !== undefined && description !== null &&
        typeof description !== "string") ||
      (imageUrl !== undefined && imageUrl !== null &&
        typeof imageUrl !== "string")
    ) {
      return res.status(400).json({
        message: "รูปแบบรายละเอียดหรือ URL รูปภาพไม่ถูกต้อง"
      });
    }

    const category = await prisma.category.findUnique({
      where: { categoryID: parsedCategoryID }
    });

    if (!category) {
      return res.status(404).json({
        message: "ไม่พบหมวดหมู่สินค้าที่ระบุ"
      });
    }

    // ค้นหาร้านค้าจากบัญชีผู้ขายที่เข้าสู่ระบบ
    const seller = await prisma.seller.findUnique({
      where: { userID: req.user.userID }
    });

    if (!seller) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลร้านค้าของคุณ"
      });
    }

    const product = await prisma.product.create({
      data: {
        sellerID: seller.sellerID,
        categoryID: parsedCategoryID,
        productName: productName.trim(),
        description: description?.trim() || null,
        price: parsedPrice.toFixed(2),
        stock: parsedStock,
        imageUrl: imageUrl?.trim() || null
      },
      include: {
        category: true,
        seller: {
          select: {
            sellerID: true,
            shopName: true
          }
        }
      }
    });

    return res.status(201).json({
      message: "เพิ่มสินค้าสำเร็จ",
      data: product
    });
  } catch (error) {
    console.error("Create Product Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถเพิ่มสินค้าได้"
    });
  }
};

// ดูสินค้าทั้งหมด (เปิดให้ทุกคนดูได้)
export const getProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        seller: {
          select: {
            sellerID: true,
            shopName: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return res.status(200).json({
      message: "ดึงรายการสินค้าสำเร็จ",
      data: products
    });
  } catch (error) {
    console.error("Get Products Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถดึงรายการสินค้าได้"
    });
  }
};

// ดูสินค้าของร้านตัวเอง
export const getMyProducts = async (req, res) => {
  try {
    const seller = await prisma.seller.findUnique({
      where: { userID: req.user.userID }
    });

    if (!seller) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลร้านค้าของคุณ"
      });
    }

    const products = await prisma.product.findMany({
      where: {
        sellerID: seller.sellerID
      },
      include: {
        category: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return res.status(200).json({
      message: "ดึงสินค้าของร้านสำเร็จ",
      data: products
    });
  } catch (error) {
    console.error("Get My Products Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถดึงสินค้าของร้านได้"
    });
  }
};

// ดูรายละเอียดสินค้าตาม ID
export const getProductById = async (req, res) => {
  try {
    const productID = Number(req.params.id);

    if (!Number.isInteger(productID) || productID <= 0) {
      return res.status(400).json({
        message: "productID ไม่ถูกต้อง"
      });
    }

    const product = await prisma.product.findUnique({
      where: { productID },
      include: {
        category: true,
        seller: {
          select: {
            sellerID: true,
            shopName: true,
            description: true
          }
        }
      }
    });

    if (!product) {
      return res.status(404).json({
        message: "ไม่พบสินค้า"
      });
    }

    return res.status(200).json({
      message: "ดึงรายละเอียดสินค้าสำเร็จ",
      data: product
    });
  } catch (error) {
    console.error("Get Product Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถดึงรายละเอียดสินค้าได้"
    });
  }
};

// แก้ไขสินค้า (เฉพาะเจ้าของสินค้า)
export const updateProduct = async (req, res) => {
  try {
    const productID = Number(req.params.id);
    const {
      categoryID,
      productName,
      description,
      price,
      stock,
      imageUrl
    } = req.body;

    if (!Number.isInteger(productID) || productID <= 0) {
      return res.status(400).json({
        message: "productID ไม่ถูกต้อง"
      });
    }

    const hasUpdate = [
      categoryID,
      productName,
      description,
      price,
      stock,
      imageUrl
    ].some(value => value !== undefined);

    if (!hasUpdate) {
      return res.status(400).json({
        message: "กรุณาระบุข้อมูลที่ต้องการแก้ไข"
      });
    }

    const seller = await prisma.seller.findUnique({
      where: { userID: req.user.userID }
    });

    if (!seller) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลร้านค้าของคุณ"
      });
    }

    const existingProduct = await prisma.product.findFirst({
      where: {
        productID,
        sellerID: seller.sellerID
      }
    });

    if (!existingProduct) {
      return res.status(404).json({
        message: "ไม่พบสินค้าในร้านของคุณ"
      });
    }

    const data = {};

    if (categoryID !== undefined) {
      const parsedCategoryID = Number(categoryID);

      if (!Number.isInteger(parsedCategoryID) || parsedCategoryID <= 0) {
        return res.status(400).json({
          message: "categoryID ไม่ถูกต้อง"
        });
      }

      const category = await prisma.category.findUnique({
        where: { categoryID: parsedCategoryID }
      });

      if (!category) {
        return res.status(404).json({
          message: "ไม่พบหมวดหมู่สินค้า"
        });
      }

      data.categoryID = parsedCategoryID;
    }

    if (productName !== undefined) {
      if (typeof productName !== "string" || !productName.trim()) {
        return res.status(400).json({
          message: "ชื่อสินค้าต้องไม่เป็นค่าว่าง"
        });
      }
      data.productName = productName.trim();
    }

    if (description !== undefined) {
      if (description !== null && typeof description !== "string") {
        return res.status(400).json({
          message: "รายละเอียดสินค้าต้องเป็นข้อความ"
        });
      }
      data.description = description?.trim() || null;
    }

    if (price !== undefined) {
      const parsedPrice = Number(price);

      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({
          message: "ราคาสินค้าไม่ถูกต้อง"
        });
      }
      data.price = parsedPrice.toFixed(2);
    }

    if (stock !== undefined) {
      const parsedStock = Number(stock);

      if (!Number.isInteger(parsedStock) || parsedStock < 0) {
        return res.status(400).json({
          message: "จำนวนสินค้าไม่ถูกต้อง"
        });
      }
      data.stock = parsedStock;
    }

    if (imageUrl !== undefined) {
      if (imageUrl !== null && typeof imageUrl !== "string") {
        return res.status(400).json({
          message: "URL รูปภาพไม่ถูกต้อง"
        });
      }
      data.imageUrl = imageUrl?.trim() || null;
    }

    const product = await prisma.product.update({
      where: { productID },
      data,
      include: {
        category: true
      }
    });

    return res.status(200).json({
      message: "แก้ไขสินค้าสำเร็จ",
      data: product
    });
  } catch (error) {
    console.error("Update Product Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถแก้ไขสินค้าได้"
    });
  }
};

// ลบสินค้า (เฉพาะเจ้าของสินค้า)
export const deleteProduct = async (req, res) => {
  try {
    const productID = Number(req.params.id);

    if (!Number.isInteger(productID) || productID <= 0) {
      return res.status(400).json({
        message: "productID ไม่ถูกต้อง"
      });
    }

    const seller = await prisma.seller.findUnique({
      where: { userID: req.user.userID }
    });

    if (!seller) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลร้านค้าของคุณ"
      });
    }

    const product = await prisma.product.findFirst({
      where: {
        productID,
        sellerID: seller.sellerID
      }
    });

    if (!product) {
      return res.status(404).json({
        message: "ไม่พบสินค้าในร้านของคุณ"
      });
    }

    await prisma.product.delete({
      where: { productID }
    });

    return res.status(200).json({
      message: "ลบสินค้าสำเร็จ"
    });
  } catch (error) {
    console.error("Delete Product Error:", error);

    if (error.code === "P2003") {
      return res.status(409).json({
        message: "ไม่สามารถลบสินค้าได้ เนื่องจากมีข้อมูลตะกร้าสินค้า คำสั่งซื้อ หรือรีวิวที่อ้างอิงอยู่"
      });
    }

    return res.status(500).json({
      message: "ไม่สามารถลบสินค้าได้"
    });
  }
};
