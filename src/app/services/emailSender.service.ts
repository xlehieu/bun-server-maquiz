import dayjs from 'dayjs';
import { transporter } from '../../config/emailSender';
//refactor bằng hbs sau
export const sendResetPasswordEmail = async (to: string, token: string) => {
    const resetLink = `${process.env.ALLOW_ORIGIN}/auth/dat-lai-mat-khau?token=${token}`;
    await transporter.sendMail({
        from: `MaQuiz <${process.env.SMTP_USER}>`,
        to,
        subject: '[MaQuiz] Đặt lại mật khẩu',
        html: `<div style="background-color: #f0f2f5; padding: 50px 20px; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
    <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; border-radius: 32px; padding: 40px; box-shadow: 0 20px 40px rgba(0,0,0,0.05); text-align: center;">
        
        <div style="width: 80px; height: 80px; background: #eff6ff; border-radius: 24px; margin: 0 auto 24px; display: flex; align-items: center; justify-content: center;">
            <span style="font-size: 40px;">🔐</span>
        </div>

        <h1 style="color: #1e293b; font-size: 24px; font-weight: 800; margin-bottom: 16px; letter-spacing: -0.5px;">
            Đặt lại mật khẩu
        </h1>
        <a href="${resetLink}" 
           style="display: inline-block; 
                  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
                  color: #ffffff !important; 
                  padding: 18px 40px; 
                  text-decoration: none; 
                  border-radius: 16px; 
                  font-weight: 700; 
                  font-size: 15px;
                  text-transform: uppercase;
                  letter-spacing: 1px;
                  box-shadow: 0 10px 25px rgba(37, 99, 235, 0.3);
                  transition: all 0.3s ease;">
            XÁC NHẬN ĐẶT LẠI
        </a>

        <div style="margin-top: 40px; padding-top: 24px; border-top: 1px solid #f1f5f9;">
            <p style="color: #94a3b8; font-size: 13px; margin-bottom: 8px;">
                Liên kết này sẽ hết hạn sau <b>60 phút</b>.
            </p>
            <p style="color: #94a3b8; font-size: 13px;">
                Nếu bạn không yêu cầu thay đổi này, bạn có thể an tâm bỏ qua email này.
            </p>
        </div>
    </div>

    <div style="text-align: center; margin-top: 24px;">
        <p style="color: #94a3b8; font-size: 12px;">
            © ${dayjs().year()} MaQuiz. Đây là email tự động, vui lòng không phản hồi.
        </p>
    </div>
</div>`,
    });
};
export const sendNotificationEmailClassExam = async (
    studentEmailList: string[],
    classCode: string,
    idClassExam: string,
    className: string,
    subject: string,
) => {
    const link = `${process.env.ALLOW_ORIGIN}/take-exam/${classCode}/${idClassExam}`;

    const htmlContent = `
    <div style="background-color: #f8fafc; padding: 50px 20px; font-family: 'Segoe UI', Arial, sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
            
            <div style="background-color: #3b82f6; padding: 30px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 28px; letter-spacing: 1px;">MaQuiz</h1>
                <p style="color: #e0e7ff; margin: 5px 0 0; font-size: 14px;">Hệ thống quản lý thi trực tuyến</p>
            </div>

            <div style="padding: 40px;">
                <h2 style="color: #1e293b; font-size: 22px; margin-top: 0;">📚 Thông báo kỳ thi mới!</h2>
                <p style="color: #64748b; font-size: 16px; line-height: 1.6;">
                    Chào bạn, một kỳ thi mới vừa được khởi tạo trong lớp học của bạn. Hãy kiểm tra thông tin chi tiết bên dưới:
                </p>

                <div style="background-color: #f1f5f9; border-radius: 16px; padding: 25px; margin: 30px 0;">
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding-bottom: 10px; color: #94a3b8; font-size: 13px; text-transform: uppercase; font-weight: bold;">Lớp học</td>
                            <td style="padding-bottom: 10px; color: #1e293b; font-size: 15px; font-weight: 600; text-align: right;">${className}</td>
                        </tr>
                        <tr>
                            <td style="padding-bottom: 10px; color: #94a3b8; font-size: 13px; text-transform: uppercase; font-weight: bold;">Môn học</td>
                            <td style="padding-bottom: 10px; color: #1e293b; font-size: 15px; font-weight: 600; text-align: right;">${subject}</td>
                        </tr>
                        <tr>
                            <td style="color: #94a3b8; font-size: 13px; text-transform: uppercase; font-weight: bold;">Mã lớp</td>
                            <td style="color: #3b82f6; font-size: 15px; font-weight: bold; text-align: right;">${classCode}</td>
                        </tr>
                    </table>
                </div>

                <div style="text-align: center; margin-top: 35px;">
                    <a href="${link}" 
                       style="display: inline-block; background-color: #3b82f6; color: #ffffff !important; padding: 16px 40px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 16px; box-shadow: 0 8px 20px rgba(59, 130, 246, 0.3);">
                        VÀO THI NGAY
                    </a>
                </div>

                <p style="color: #94a3b8; font-size: 13px; text-align: center; margin-top: 30px;">
                    Nếu nút trên không hoạt động, hãy copy đường dẫn này: <br>
                    <span style="color: #3b82f6;">${link}</span>
                </p>
            </div>

            <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0;">
                <p style="color: #94a3b8; font-size: 12px; margin: 0;">
                    © ${dayjs().year()} MaQuiz. Đây là email tự động, vui lòng không phản hồi.
                </p>
            </div>
        </div>
    </div>
  `;

    await transporter.sendMail({
        from: `"MaQuiz" <${process.env.SMTP_USER}>`,
        bcc: studentEmailList,
        subject: `[MaQuiz] Thông báo kỳ thi mới: ${subject} - Lớp ${className}`,
        html: htmlContent,
    });
};

export const sendNotificationClassAnnouncement = async (
    studentEmailList: string[],
    classCode: string,
    className: string,
    subject: string,
) => {
    // Đường dẫn dẫn thẳng vào trang chi tiết lớp học
    const link = `${process.env.ALLOW_ORIGIN}/my-dashboard/lop-hoc/${classCode}`;

    const htmlContent = `
    <div style="background-color: #f1f5f9; padding: 50px 20px; font-family: 'Segoe UI', Arial, sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 15px 35px rgba(0,0,0,0.05);">
            
            <div style="background-color: #6366f1; padding: 30px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: 1px;">MaQuiz</h1>
                <p style="color: #e0e7ff; margin: 5px 0 0; font-size: 14px; opacity: 0.9;">Thông báo từ lớp học</p>
            </div>

            <div style="padding: 40px;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <span style="background-color: #eef2ff; color: #6366f1; padding: 8px 16px; border-radius: 99px; font-size: 12px; font-weight: bold; text-transform: uppercase;">📢 Bảng tin mới</span>
                </div>
                
                <h2 style="color: #1e293b; font-size: 22px; margin-top: 0; text-align: center;">Lớp học có thông báo mới!</h2>
                
                <p style="color: #64748b; font-size: 16px; line-height: 1.6; text-align: center;">
                    Chào bạn, giáo viên vừa đăng một thông báo mới lên bảng tin của lớp <strong>${className}</strong>. Hãy truy cập vào hệ thống để không bỏ lỡ các thông tin quan trọng.
                </p>

                <div style="background-color: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 16px; padding: 20px; margin: 30px 0;">
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 5px 0; color: #94a3b8; font-size: 13px;">Lớp học:</td>
                            <td style="padding: 5px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${className}</td>
                        </tr>
                        <tr>
                            <td style="padding: 5px 0; color: #94a3b8; font-size: 13px;">Môn học:</td>
                            <td style="padding: 5px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${subject}</td>
                        </tr>
                        <tr>
                            <td style="padding: 5px 0; color: #94a3b8; font-size: 13px;">Mã định danh:</td>
                            <td style="padding: 5px 0; color: #6366f1; font-size: 14px; font-weight: bold; text-align: right;">${classCode}</td>
                        </tr>
                    </table>
                </div>

                <div style="text-align: center; margin-top: 35px;">
                    <a href="${link}" 
                       style="display: inline-block; background-color: #6366f1; color: #ffffff !important; padding: 16px 45px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 16px; box-shadow: 0 10px 20px rgba(99, 102, 241, 0.2);">
                        XEM CHI TIẾT
                    </a>
                </div>
            </div>

            <div style="background-color: #f8fafc; padding: 25px; text-align: center; border-top: 1px solid #f1f5f9;">
                <p style="color: #94a3b8; font-size: 12px; margin: 0;">
                    © ${dayjs().year()} MaQuiz. Môi trường học tập chuyên nghiệp.<br>
                    Đây là email hệ thống, vui lòng không phản hồi email này.
                </p>
            </div>
        </div>
    </div>
  `;

    await transporter.sendMail({
        from: `"MaQuiz" <${process.env.SMTP_USER}>`,
        bcc: studentEmailList,
        subject: `[MaQuiz] Thông báo mới từ lớp ${className}`,
        html: htmlContent,
    });
};
