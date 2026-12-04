
import prisma from "../config/prisma.js";

// สมัครเป็นผู้ขาย
export const createSeller = async (req, res) => {
  try {
    const { shopName, description } = req.body;
    const userID = req.user.userID;

    if (!shopName || typeof shopName !== "string" || !shopName.trim()) {
      return res.status(400).json({
        message: "กรุณาระบุชื่อร้านค้า"
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        message: "รายละเอียดร้านค้าต้องเป็นข้อความ"
      });
    }

    const existingSeller = await prisma.seller.findUnique({
      where: { userID }
    });

    if (existingSeller) {
      return res.status(409).json({
        message: "บัญชีนี้สมัครเป็นผู้ขายแล้ว"
      });
    }

    const seller = await prisma.$transaction(async (tx) => {
      const newSeller = await tx.seller.create({
        data: {
          userID,
          shopName: shopName.trim(),
          description: description?.trim() || null
        }
      });

      // เปลี่ยน role ของบัญชีเป็น seller
      await tx.user.update({
        where: { userID },
        data: { role: "seller" }
      });

      return newSeller;
    });

    return res.status(201).json({
      message: "สมัครเป็นผู้ขายสำเร็จ",
      data: seller
    });
  } catch (error) {
    console.error("Create Seller Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถสมัครเป็นผู้ขายได้"
    });
  }
};

// ดูข้อมูลร้านค้าของตัวเอง
export const getMySeller = async (req, res) => {
  try {
    const seller = await prisma.seller.findUnique({
      where: {
        userID: req.user.userID
      },
      include: {
        user: {
          select: {
            userID: true,
            username: true,
            email: true,
            fullname: true,
            phone: true,
            profileImg: true
          }
        }
      }
    });

    if (!seller) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลร้านค้าของคุณ"
      });
    }

    return res.status(200).json({
      message: "ดึงข้อมูลร้านค้าสำเร็จ",
      data: seller
    });
  } catch (error) {
    console.error("Get My Seller Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลร้านค้าได้"
    });
  }
};

// แก้ไขข้อมูลร้านค้าของตัวเอง
export const updateSeller = async (req, res) => {
  try {
    const { shopName, description } = req.body;
    const userID = req.user.userID;

    if (shopName === undefined && description === undefined) {
      return res.status(400).json({
        message: "กรุณาระบุข้อมูลที่ต้องการแก้ไข"
      });
    }

    if (
      shopName !== undefined &&
      (typeof shopName !== "string" || !shopName.trim())
    ) {
      return res.status(400).json({
        message: "ชื่อร้านค้าต้องไม่เป็นค่าว่าง"
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        message: "รายละเอียดร้านค้าต้องเป็นข้อความ"
      });
    }

    const existingSeller = await prisma.seller.findUnique({
      where: { userID }
    });

    if (!existingSeller) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลร้านค้า"
      });
    }

    const seller = await prisma.seller.update({
      where: { userID },
      data: {
        ...(shopName !== undefined && { shopName: shopName.trim() }),
        ...(description !== undefined && {
          description: description?.trim() || null
        })
      }
    });

    return res.status(200).json({
      message: "แก้ไขข้อมูลร้านค้าสำเร็จ",
      data: seller
    });
  } catch (error) {
    console.error("Update Seller Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถแก้ไขข้อมูลร้านค้าได้"
    });
  }
};

// Admin ดูรายชื่อผู้ขายทั้งหมด
export const getSellers = async (req, res) => {
  try {
    const sellers = await prisma.seller.findMany({
      include: {
        user: {
          select: {
            userID: true,
            username: true,
            email: true,
            fullname: true,
            phone: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return res.status(200).json({
      message: "ดึงรายชื่อผู้ขายสำเร็จ",
      data: sellers
    });
  } catch (error) {
    console.error("Get Sellers Error:", error);
    return res.status(500).json({
      message: "ไม่สามารถดึงรายชื่อผู้ขายได้"
    });
  }
};
