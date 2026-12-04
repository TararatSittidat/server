
import prisma from "../config/prisma.js";

// เพิ่มผู้ดูแลระบบ
export const createAdmin = async (req, res) => {
  try {
    const { userID } = req.body;
    const id = Number(userID);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "กรุณาระบุ userID ให้ถูกต้อง"
      });
    }

    const user = await prisma.user.findUnique({
      where: { userID: id }
    });

    if (!user) {
      return res.status(404).json({
        message: "ไม่พบสมาชิก"
      });
    }

    if (user.role === "admin") {
      return res.status(409).json({
        message: "สมาชิกคนนี้เป็น Admin อยู่แล้ว"
      });
    }

    if (user.role !== "user") {
      return res.status(400).json({
        message: "สามารถเพิ่มสิทธิ์ Admin ให้สมาชิกที่มี role เป็น user เท่านั้น"
      });
    }

    const admin = await prisma.$transaction(async (tx) => {
      const newAdmin = await tx.admin.create({
        data: { userID: id },
        include: {
          user: {
            select: {
              userID: true,
              username: true,
              fullname: true,
              email: true,
              role: true
            }
          }
        }
      });

      await tx.user.update({
        where: { userID: id },
        data: { role: "admin" }
      });

      return newAdmin;
    });

    res.status(201).json({
      message: "เพิ่มผู้ดูแลระบบสำเร็จ",
      admin: {
        ...admin,
        user: {
          ...admin.user,
          role: "admin"
        }
      }
    });

  } catch (error) {
    console.error("Create admin error:", error);

    res.status(500).json({
      message: "ไม่สามารถเพิ่มผู้ดูแลระบบได้"
    });
  }
};


// แสดงรายชื่อผู้ดูแลระบบ
export const getAdmins = async (req, res) => {
  try {
    const admins = await prisma.admin.findMany({
      include: {
        user: {
          select: {
            userID: true,
            username: true,
            fullname: true,
            email: true,
            phone: true,
            profileImg: true,
            role: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.json({
      message: "แสดงรายชื่อผู้ดูแลระบบสำเร็จ",
      admins
    });

  } catch (error) {
    console.error("Get admins error:", error);

    res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลผู้ดูแลระบบได้"
    });
  }
};


// แสดงข้อมูล Admin ตาม ID
export const getAdminById = async (req, res) => {
  try {
    const adminID = Number(req.params.id);

    if (!Number.isInteger(adminID) || adminID <= 0) {
      return res.status(400).json({
        message: "รหัส Admin ไม่ถูกต้อง"
      });
    }

    const admin = await prisma.admin.findUnique({
      where: { adminID },
      include: {
        user: {
          select: {
            userID: true,
            username: true,
            fullname: true,
            email: true,
            phone: true,
            profileImg: true,
            role: true
          }
        }
      }
    });

    if (!admin) {
      return res.status(404).json({
        message: "ไม่พบข้อมูล Admin"
      });
    }

    res.json({
      message: "แสดงข้อมูล Admin สำเร็จ",
      admin
    });

  } catch (error) {
    console.error("Get admin error:", error);

    res.status(500).json({
      message: "ไม่สามารถดึงข้อมูล Admin ได้"
    });
  }
};


// ลบสิทธิ์ Admin
export const deleteAdmin = async (req, res) => {
  try {
    const adminID = Number(req.params.id);

    if (!Number.isInteger(adminID) || adminID <= 0) {
      return res.status(400).json({
        message: "รหัส Admin ไม่ถูกต้อง"
      });
    }

    const admin = await prisma.admin.findUnique({
      where: { adminID }
    });

    if (!admin) {
      return res.status(404).json({
        message: "ไม่พบข้อมูล Admin"
      });
    }

    // ป้องกันการลบ Admin คนสุดท้าย
    const adminCount = await prisma.admin.count();

    if (adminCount <= 1) {
      return res.status(400).json({
        message: "ไม่สามารถลบ Admin คนสุดท้ายได้"
      });
    }

    await prisma.$transaction([
      prisma.admin.delete({
        where: { adminID }
      }),
      prisma.user.update({
        where: { userID: admin.userID },
        data: { role: "user" }
      })
    ]);

    res.json({
      message: "ลบสิทธิ์ Admin สำเร็จ"
    });

  } catch (error) {
    console.error("Delete admin error:", error);

    res.status(500).json({
      message: "ไม่สามารถลบสิทธิ์ Admin ได้"
    });
  }
};
