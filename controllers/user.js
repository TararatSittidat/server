
import prisma from "../config/prisma.js";

// 1. ดึงข้อมูลผู้ใช้ทั้งหมด (Admin)
export const getUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        userID: true,
        username: true,
        email: true,
        fullname: true,
        phone: true,
        profileImg: true,
        role: true
      },
      orderBy: {
        userID: "desc"
      }
    });

    return res.status(200).json({
      message: "ดึงข้อมูลผู้ใช้สำเร็จ",
      data: users
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลผู้ใช้ได้"
    });
  }
};


// 2. ดึงข้อมูลผู้ใช้ตาม ID (Admin)
export const getUserById = async (req, res) => {
  try {
    const userID = Number(req.params.id);

    if (!Number.isInteger(userID) || userID <= 0) {
      return res.status(400).json({
        message: "รหัสผู้ใช้ไม่ถูกต้อง"
      });
    }

    const user = await prisma.user.findUnique({
      where: { userID },
      select: {
        userID: true,
        username: true,
        email: true,
        fullname: true,
        phone: true,
        profileImg: true,
        role: true,
        healthProfile: {
          select: {
            age: true,
            height: true,
            activityLevel: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลผู้ใช้"
      });
    }

    return res.status(200).json({
      message: "ดึงข้อมูลผู้ใช้สำเร็จ",
      data: user
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "เกิดข้อผิดพลาดในการดึงข้อมูล"
    });
  }
};


// 3. ดึงโปรไฟล์ของตัวเอง
export const getUserProfile = async (req, res) => {
  try {
    const userID = req.user.userID;

    const user = await prisma.user.findUnique({
      where: { userID },
      select: {
        userID: true,
        username: true,
        email: true,
        fullname: true,
        phone: true,
        profileImg: true,
        role: true,
        healthProfile: {
          select: {
            healthID: true,
            age: true,
            height: true,
            activityLevel: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        message: "ไม่พบข้อมูลผู้ใช้"
      });
    }

    return res.status(200).json({
      message: "ดึงโปรไฟล์สำเร็จ",
      data: user
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถดึงโปรไฟล์ได้"
    });
  }
};


// 4. แก้ไขข้อมูลผู้ใช้ (Admin)
export const updateUser = async (req, res) => {
  try {
    const userID = Number(req.params.id);
    const { username, email, fullname, phone, profileImg } = req.body;

    if (!Number.isInteger(userID) || userID <= 0) {
      return res.status(400).json({
        message: "รหัสผู้ใช้ไม่ถูกต้อง"
      });
    }

    const user = await prisma.user.update({
      where: { userID },
      data: {
        ...(username !== undefined && { username }),
        ...(email !== undefined && { email }),
        ...(fullname !== undefined && { fullname }),
        ...(phone !== undefined && { phone }),
        ...(profileImg !== undefined && { profileImg })
      },
      select: {
        userID: true,
        username: true,
        email: true,
        fullname: true,
        phone: true,
        profileImg: true,
        role: true
      }
    });

    return res.status(200).json({
      message: "แก้ไขข้อมูลสำเร็จ",
      data: user
    });

  } catch (error) {
    console.error(error);

    if (error.code === "P2025") {
      return res.status(404).json({
        message: "ไม่พบข้อมูลผู้ใช้"
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "อีเมลนี้ถูกใช้งานแล้ว"
      });
    }

    return res.status(500).json({
      message: "ไม่สามารถแก้ไขข้อมูลได้"
    });
  }
};


// 5. ลบข้อมูลผู้ใช้ (Admin)
export const deleteUser = async (req, res) => {
  try {
    const userID = Number(req.params.id);

    if (!Number.isInteger(userID) || userID <= 0) {
      return res.status(400).json({
        message: "รหัสผู้ใช้ไม่ถูกต้อง"
      });
    }

    await prisma.user.delete({
      where: { userID }
    });

    return res.status(200).json({
      message: "ลบข้อมูลผู้ใช้สำเร็จ"
    });

  } catch (error) {
    console.error(error);

    if (error.code === "P2025") {
      return res.status(404).json({
        message: "ไม่พบข้อมูลผู้ใช้"
      });
    }

    if (error.code === "P2003") {
      return res.status(409).json({
        message: "ไม่สามารถลบผู้ใช้ได้ เนื่องจากยังมีข้อมูลที่เกี่ยวข้อง"
      });
    }

    return res.status(500).json({
      message: "ไม่สามารถลบข้อมูลได้"
    });
  }
};
