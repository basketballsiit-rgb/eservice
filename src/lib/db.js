import mysql from 'mysql2/promise';

let pool;
let isInitialized = false;

export async function getDbPool() {
  if (!pool) {
    // Connect to MySQL server using localhost
    const baseConnection = await mysql.createConnection({
      host: '127.0.0.1',
      user: 'root',
      password: '@Npc2026#',
    });

    await baseConnection.query(
      "CREATE DATABASE IF NOT EXISTS `eservice_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
    );
    await baseConnection.end();

    // Now create connection pool to the specific database
    pool = mysql.createPool({
      host: '127.0.0.1',
      user: 'root',
      password: '@Npc2026#',
      database: 'eservice_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return pool;
}

export async function initDb() {
  if (isInitialized) return;
  const db = await getDbPool();
  isInitialized = true;

  // Create Departments table
  await db.query(`
    CREATE TABLE IF NOT EXISTS departments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      subtitle VARCHAR(500) NOT NULL,
      bg_color VARCHAR(100) NOT NULL,
      icon VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // Auto-patch existing row for Department 4 to match user requirement exactly
  await db.query(`UPDATE departments SET name = 'ฝ่ายวิชาการ', subtitle = 'บริหารจัดการงานหลักสูตร การจัดการเรียนการสอน วัดผลประเมินผล และวิทยบริการ' WHERE name LIKE '%วิชาการ%' OR name LIKE '%ทุนวิจัยภายนอก%'`);
  await db.query(`UPDATE departments SET name = 'ฝ่ายกิจการนักเรียนนักศึกษา' WHERE name LIKE '%พัฒนากิจการนักเรียน%'`);

  // Create Services table
  await db.query(`
    CREATE TABLE IF NOT EXISTS services (
      id INT AUTO_INCREMENT PRIMARY KEY,
      department_id INT NOT NULL,
      name VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      url VARCHAR(500) NOT NULL,
      icon VARCHAR(50) NOT NULL,
      views INT DEFAULT 0,
      rating_sum INT DEFAULT 0,
      rating_count INT DEFAULT 0,
      is_dev BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // Create Reviews table
  await db.query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INT AUTO_INCREMENT PRIMARY KEY,
      service_id INT NOT NULL,
      rating INT NOT NULL,
      comment TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // Create Site Settings table (for portal open/close toggle and theme configuration)
  await db.query(`
    CREATE TABLE IF NOT EXISTS site_settings (
      setting_key VARCHAR(100) PRIMARY KEY,
      setting_value TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await db.query(`
    INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES
    ('portal_closed', '0'),
    ('portal_closed_message', 'ระบบปิดให้บริการชั่วคราว ขออภัยในความไม่สะดวก')
  `);

  // Seed sample data if empty
  const [rows] = await db.query('SELECT COUNT(*) as count FROM departments');
  if (rows[0].count === 0) {
    // 1. ฝ่ายบริหารทรัพยากร
    const [dept1] = await db.query(`
      INSERT INTO departments (name, subtitle, bg_color, icon)
      VALUES ('ฝ่ายบริหารทรัพยากร', 'บริหารจัดการงบประมาณ การเงิน พัสดุ และบุคลากรภายในองค์กร', 'from-amber-600 to-amber-700', '💼')
    `);

    // 2. ฝ่ายยุทธศาสตร์และแผนงาน
    const [dept2] = await db.query(`
      INSERT INTO departments (name, subtitle, bg_color, icon)
      VALUES ('ฝ่ายยุทธศาสตร์และแผนงาน', 'รวบรวมข้อมูลสารสนเทศเพื่อการวางแผนและติดตามตัวชี้วัดของสถานศึกษา', 'from-teal-600 to-teal-700', '📈')
    `);

    // 3. ฝ่ายกิจการนักเรียน นักศึกษา
    const [dept3] = await db.query(`
      INSERT INTO departments (name, subtitle, bg_color, icon)
      VALUES ('ฝ่ายพัฒนากิจการนักเรียน', 'พัฒนาระบบสารสนเทศช่วยงาน ฝ่ายพัฒนากิจการนักเรียน นักศึกษา', 'from-blue-600 to-blue-700', '👨‍🎓')
    `);

    // 4. ฝ่ายวิชาการ
    const [dept4] = await db.query(`
      INSERT INTO departments (name, subtitle, bg_color, icon)
      VALUES ('ฝ่ายวิชาการ', 'พัฒนาระบบ เพื่อขอทุนวิจัย นวัตกรรม ชุมชน', 'from-green-600 to-green-700', '📖')
    `);

    // Insert Services for Dept 1
    await db.query(`
      INSERT INTO services (department_id, name, description, url, icon, views, rating_sum, rating_count, is_dev) VALUES
      (?, 'ระบบเบิกจ่ายพัสดุออนไลน์', 'จัดการคำร้องขอเบิกพัสดุและอุปกรณ์สำนักงานสำหรับบุคลากร', '#', '📦', 45, 24, 5, false),
      (?, 'ระบบแจ้งซ่อมบำรุง (E-Maintenance)', 'แจ้งซ่อมอาคารสถานที่ อุปกรณ์คอมพิวเตอร์ และระบบเครือข่ายภายในสถานศึกษา', '#', '🔧', 32, 18, 4, false)
    `, [dept1.insertId, dept1.insertId]);

    // Insert Services for Dept 2
    await db.query(`
      INSERT INTO services (department_id, name, description, url, icon, views, rating_sum, rating_count, is_dev) VALUES
      (?, 'ระบบบริหารจัดการแผนปฏิบัติการประจำปี', 'จัดทำและติดตามความก้าวหน้าการใช้จ่ายงบประมาณตามโครงการของแต่ละฝ่าย', '#', '📊', 28, 14, 3, false),
      (?, 'ระบบฐานข้อมูลประกันคุณภาพการศึกษา (QA)', 'จัดเก็บหลักฐานและตัวชี้วัดสำหรับการประเมินคุณภาพการศึกษาภายในและภายนอก', '#', '📑', 12, 0, 0, true)
    `, [dept2.insertId, dept2.insertId]);

    // Insert Services for Dept 3 (Matching screenshot precisely!)
    await db.query(`
      INSERT INTO services (department_id, name, description, url, icon, views, rating_sum, rating_count, is_dev) VALUES
      (?, 'ระบบบริหารจัดการการออกบริการชุมชน', 'ระบบนี้จะช่วยลดภาระงานเอกสารและทำให้วิทยาลัยอาชีวศึกษาแพร่สามารถติดตามผลสัมฤทธิ์ของโครงการ', '#', '🛠️', 19, 0, 0, false),
      (?, 'ระบบบริหารจัดการข้อมูลงานพยาบาลและประกันอุบัติเหตุ', 'ระบบถูกออกแบบและพัฒนาเพื่อตอบสนองต่อความต้องการของงานพยาบาลในสถานศึกษา ตลอดจนรองรับการเบิกจ่าย', '#', '👩‍⚕️', 10, 0, 0, false),
      (?, 'ระบบสารสนเทศงานปกครอง', 'ข้อมูลนักเรียน นักศึกษา,การกระทำความผิด,การบำเพ็ญประโยชน์,ตรวจสารเสพติด', '#', '🛡️', 10, 0, 0, false),
      (?, 'ระบบสารสนเทศองค์การนักวิชาชีพในอนาคตแห่งประเทศไทย', 'สนับสนุนการดำเนินงานกิจกรรมขององค์การนักวิชาชีพในอนาคตแห่งประเทศไทย (อวท.)', '#', '🏢', 20, 25, 5, false),
      (?, 'ระบบทะเบียนรถ วศ.แพร่', 'ระบบจัดการข้อมูลทะเบียนรถยนต์และรถจักรยานยนต์ของบุคลากรและนักศึกษา', '#', '🚗', 16, 0, 0, false),
      (?, 'ระบบติดตามผู้สำเร็จการศึกษา', 'บันทึกข้อมูลและติดตามสถานะการทำงานหรือศึกษาต่อของผู้สำเร็จการศึกษา', '#', '🎓', 14, 0, 0, false)
    `, [dept3.insertId, dept3.insertId, dept3.insertId, dept3.insertId, dept3.insertId, dept3.insertId]);

    // Insert Services for Dept 4 (Matching screenshot precisely!)
    await db.query(`
      INSERT INTO services (department_id, name, description, url, icon, views, rating_sum, rating_count, is_dev) VALUES
      (?, 'ระบบจัดเก็บเอกสารโครงการ', 'ระบบจัดการเอกสารโครงการ PVC-PMIS2026 พัฒนาเพื่อรองรับการจัดเก็บและติดตามเอกสารโครงการ', '#', '📁', 17, 25, 5, false),
      (?, 'ระบบแจ้งจุดให้บริการผู้ประสบภัยธรรมชาติ จังหวัดแพร่', 'ระบบแจ้งจุดให้บริการผู้ประสบภัยธรรมชาติ จังหวัดแพร่ พัฒนาขึ้นเพื่อช่วยประสานงานและบริหารจัดการจุดให้...', '#', '📍', 16, 0, 0, false)
    `, [dept4.insertId, dept4.insertId]);
  }
}

export async function queryDb(sql, params = []) {
  const db = await getDbPool();
  const [results] = await db.query(sql, params);
  return results;
}
