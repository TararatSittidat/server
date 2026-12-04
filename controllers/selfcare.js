
import prisma from "../config/prisma.js";

const allowedStatuses = [
  "pending",
  "in_progress",
  "completed"
];

// 1. เพิ่มกิจกรรมดูแลตัวเอง
export const createSelfcare = async (req, res) => {
  try {
    const userID = req.user.userID;
    const { activity, status } = req.body;

    if (
      typeof activity !== "string" ||
      !activity.trim()
    ) {
      return res.status(400).json({
        message: "กรุณากรอกชื่อกิจกรรม"
      });
    }

    const activityStatus = status ?? "pending";

    if (!allowedStatuses.includes(activityStatus)) {
      return res.status(400).json({
        message: "สถานะกิจกรรมไม่ถูกต้อง"
      });
    }

    const selfcare = await prisma.selfcare.create({
      data: {
        userID,
        activity: activity.trim(),
        status: activityStatus
      }
    });

    return res.status(201).json({
      message: "เพิ่มกิจกรรมดูแลตัวเองสำเร็จ",
      data: selfcare
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถเพิ่มกิจกรรมได้"
    });
  }
};


// 2. ดึงกิจกรรมทั้งหมดของตัวเอง
export const getSelfcares = async (req, res) => {
  try {
    const userID = req.user.userID;

    const selfcares = await prisma.selfcare.findMany({
      where: { userID },
      orderBy: {
        SelfcareID: "desc"
      }
    });

    return res.status(200).json({
      message: "ดึงกิจกรรมสำเร็จ",
      data: selfcares
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถดึงกิจกรรมได้"
    });
  }
};


// 3. ดึงกิจกรรมตาม ID
export const getSelfcareById = async (req, res) => {
  try {
    const userID = req.user.userID;
    const SelfcareID = Number(req.params.id);

    if (!Number.isInteger(SelfcareID) || SelfcareID <= 0) {
      return res.status(400).json({
        message: "รหัสกิจกรรมไม่ถูกต้อง"
      });
    }

    const selfcare = await prisma.selfcare.findFirst({
      where: {
        SelfcareID,
        userID
      }
    });

    if (!selfcare) {
      return res.status(404).json({
        message: "ไม่พบกิจกรรม"
      });
    }

    return res.status(200).json({
      message: "ดึงข้อมูลกิจกรรมสำเร็จ",
      data: selfcare
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลกิจกรรมได้"
    });
  }
};


// 4. แก้ไขกิจกรรม
export const updateSelfcare = async (req, res) => {
  try {
    const userID = req.user.userID;
    const SelfcareID = Number(req.params.id);
    const { activity, status } = req.body;

    if (!Number.isInteger(SelfcareID) || SelfcareID <= 0) {
      return res.status(400).json({
        message: "รหัสกิจกรรมไม่ถูกต้อง"
      });
    }

    const data = {};

    if (activity !== undefined) {
      if (
        typeof activity !== "string" ||
        !activity.trim()
      ) {
        return res.status(400).json({
          message: "ชื่อกิจกรรมไม่ถูกต้อง"
        });
      }

      data.activity = activity.trim();
    }

    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "สถานะกิจกรรมไม่ถูกต้อง"
        });
      }

      data.status = status;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        message: "กรุณาระบุข้อมูลที่ต้องการแก้ไข"
      });
    }

    const existing = await prisma.selfcare.findFirst({
      where: {
        SelfcareID,
        userID
      }
    });

    if (!existing) {
      return res.status(404).json({
        message: "ไม่พบกิจกรรม"
      });
    }

    const selfcare = await prisma.selfcare.update({
      where: { SelfcareID },
      data
    });

    return res.status(200).json({
      message: "แก้ไขกิจกรรมสำเร็จ",
      data: selfcare
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถแก้ไขกิจกรรมได้"
    });
  }
};


// 5. ลบกิจกรรม
export const deleteSelfcare = async (req, res) => {
  try {
    const userID = req.user.userID;
    const SelfcareID = Number(req.params.id);

    if (!Number.isInteger(SelfcareID) || SelfcareID <= 0) {
      return res.status(400).json({
        message: "รหัสกิจกรรมไม่ถูกต้อง"
      });
    }

    const existing = await prisma.selfcare.findFirst({
      where: {
        SelfcareID,
        userID
      }
    });

    if (!existing) {
      return res.status(404).json({
        message: "ไม่พบกิจกรรม"
      });
    }

    await prisma.selfcare.delete({
      where: { SelfcareID }
    });

    return res.status(200).json({
      message: "ลบกิจกรรมสำเร็จ"
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถลบกิจกรรมได้"
    });
  }
};


// 6. สรุปจำนวนกิจกรรมตามสถานะ
export const getSelfcareSummary = async (req, res) => {
  try {
    const userID = req.user.userID;

    const summary = await prisma.selfcare.groupBy({
      by: ["status"],
      where: { userID },
      _count: {
        SelfcareID: true
      }
    });

    const result = {
      pending: 0,
      in_progress: 0,
      completed: 0
    };

    summary.forEach((item) => {
      result[item.status] = item._count.SelfcareID;
    });

    return res.status(200).json({
      message: "สรุปกิจกรรมสำเร็จ",
      data: result
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถสรุปกิจกรรมได้"
    });
  }
};
