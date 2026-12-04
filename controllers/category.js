
import prisma from "../config/prisma.js";

// เพิ่มหมวดหมู่สินค้า
export const createCategory = async (req, res) => {
  try {
    const { categoryName, description } = req.body;

    if (
      !categoryName ||
      typeof categoryName !== "string" ||
      !categoryName.trim()
    ) {
      return res.status(400).json({
        message: "กรุณาระบุชื่อหมวดหมู่สินค้า"
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        message: "รายละเอียดต้องเป็นข้อความ"
      });
    }

    const existingCategory = await prisma.category.findFirst({
      where: {
        categoryName: {
          equals: categoryName.trim()
        }
      }
    });

    if (existingCategory) {
      return res.status(409).json({
        message: "มีหมวดหมู่นี้อยู่แล้ว"
      });
    }

    const category = await prisma.category.create({
      data: {
        categoryName: categoryName.trim(),
        description: description?.trim() || null
      }
    });

    return res.status(201).json({
      message: "เพิ่มหมวดหมู่สินค้าสำเร็จ",
      data: category
    });
  } catch (error) {
    console.error("Create Category Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถเพิ่มหมวดหมู่สินค้าได้"
    });
  }
};

// ดึงหมวดหมู่สินค้าทั้งหมด
export const getCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: {
            products: true
          }
        }
      },
      orderBy: {
        categoryID: "desc"
      }
    });

    return res.status(200).json({
      message: "ดึงหมวดหมู่สินค้าสำเร็จ",
      data: categories
    });
  } catch (error) {
    console.error("Get Categories Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถดึงหมวดหมู่สินค้าได้"
    });
  }
};

// ดึงหมวดหมู่สินค้าตาม ID
export const getCategoryById = async (req, res) => {
  try {
    const categoryID = Number(req.params.id);

    if (!Number.isInteger(categoryID) || categoryID <= 0) {
      return res.status(400).json({
        message: "categoryID ไม่ถูกต้อง"
      });
    }

    const category = await prisma.category.findUnique({
      where: {
        categoryID
      },
      include: {
        products: true
      }
    });

    if (!category) {
      return res.status(404).json({
        message: "ไม่พบหมวดหมู่สินค้า"
      });
    }

    return res.status(200).json({
      message: "ดึงข้อมูลหมวดหมู่สำเร็จ",
      data: category
    });
  } catch (error) {
    console.error("Get Category Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลหมวดหมู่ได้"
    });
  }
};

// แก้ไขหมวดหมู่สินค้า
export const updateCategory = async (req, res) => {
  try {
    const categoryID = Number(req.params.id);
    const { categoryName, description } = req.body;

    if (!Number.isInteger(categoryID) || categoryID <= 0) {
      return res.status(400).json({
        message: "categoryID ไม่ถูกต้อง"
      });
    }

    if (categoryName === undefined && description === undefined) {
      return res.status(400).json({
        message: "กรุณาระบุข้อมูลที่ต้องการแก้ไข"
      });
    }

    if (
      categoryName !== undefined &&
      (typeof categoryName !== "string" || !categoryName.trim())
    ) {
      return res.status(400).json({
        message: "ชื่อหมวดหมู่ต้องไม่เป็นค่าว่าง"
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        message: "รายละเอียดต้องเป็นข้อความ"
      });
    }

    const existingCategory = await prisma.category.findUnique({
      where: { categoryID }
    });

    if (!existingCategory) {
      return res.status(404).json({
        message: "ไม่พบหมวดหมู่สินค้า"
      });
    }

    if (categoryName !== undefined) {
      const duplicate = await prisma.category.findFirst({
        where: {
          categoryName: {
            equals: categoryName.trim()
          },
          NOT: {
            categoryID
          }
        }
      });

      if (duplicate) {
        return res.status(409).json({
          message: "มีชื่อหมวดหมู่นี้แล้ว"
        });
      }
    }

    const category = await prisma.category.update({
      where: { categoryID },
      data: {
        ...(categoryName !== undefined && {
          categoryName: categoryName.trim()
        }),
        ...(description !== undefined && {
          description: description?.trim() || null
        })
      }
    });

    return res.status(200).json({
      message: "แก้ไขหมวดหมู่สำเร็จ",
      data: category
    });
  } catch (error) {
    console.error("Update Category Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถแก้ไขหมวดหมู่ได้"
    });
  }
};

// ลบหมวดหมู่สินค้า
export const deleteCategory = async (req, res) => {
  try {
    const categoryID = Number(req.params.id);

    if (!Number.isInteger(categoryID) || categoryID <= 0) {
      return res.status(400).json({
        message: "categoryID ไม่ถูกต้อง"
      });
    }

    const category = await prisma.category.findUnique({
      where: { categoryID },
      include: {
        _count: {
          select: {
            products: true
          }
        }
      }
    });

    if (!category) {
      return res.status(404).json({
        message: "ไม่พบหมวดหมู่สินค้า"
      });
    }

    if (category._count.products > 0) {
      return res.status(409).json({
        message: "ไม่สามารถลบหมวดหมู่ที่ยังมีสินค้าอยู่ได้"
      });
    }

    await prisma.category.delete({
      where: { categoryID }
    });

    return res.status(200).json({
      message: "ลบหมวดหมู่สินค้าสำเร็จ"
    });
  } catch (error) {
    console.error("Delete Category Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถลบหมวดหมู่สินค้าได้"
    });
  }
};
