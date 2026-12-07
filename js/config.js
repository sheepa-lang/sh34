/*
 * Faculty Academic Resource Portal - central configuration.
 * Edit this file to customise the portal. All values below are DEMONSTRATION data.
 * Academic content (years, branches, subjects, materials) lives in /materials/*.json.
 */
window.SITE_CONFIG = {
  websiteTitle: "Faculty Academic Resource Portal",
  welcomeMessage:
    "Welcome to my Academic Resource Portal. Explore course materials, lecture notes, presentations, assignments and other learning resources organized to support your academic journey. Learn, explore and grow.",
  demoNotice:
    "Demonstration portal with sample data. This is an individual faculty resource site, not the official VJCET website.",

  // Format "YYYY-YYYY". Years before this are shown in the Academic Archive.
  currentAcademicYear: "2026-2027",

  college: {
    name: "Viswajyothi College of Engineering and Technology",
    shortName: "VJCET",
    website: "https://vjcet.org/",
    logo: "assets/college-logo.png" // replaceable placeholder
  },

  faculty: {
    name: "Dr. Arun Kumar",
    designation: "Assistant Professor",
    department: "Computer Science and Engineering",
    photo: "assets/faculty-photo.jpg", // replaceable placeholder
    experience: "8 Years",
    qualifications: [
      "Ph.D. in Computer Science and Engineering (Sample)",
      "M.Tech. in Computer Science and Engineering (Sample)",
      "B.Tech. in Computer Science and Engineering (Sample)"
    ],
    biography:
      "Dr. Arun Kumar is a dedicated academic professional in Computer Science and Engineering with an interest in developing strong technical foundations among engineering students. His teaching approach emphasizes conceptual understanding, practical implementation, problem-solving and continuous learning. He is interested in emerging technologies, software development and innovative computing solutions.",
    expertise: [
      "Data Structures and Algorithms",
      "Database Management Systems",
      "Computer Networks",
      "Operating Systems",
      "Python Programming",
      "Web Development",
      "Software Engineering"
    ],
    researchInterests: [
      "Artificial Intelligence",
      "Machine Learning",
      "Data Analytics",
      "Cloud Computing",
      "Internet of Things",
      "Intelligent Software Systems"
    ],
    publications: [
      {
        title: "Intelligent Data Analysis Using Machine Learning Techniques",
        note: "Demonstration publication, not a real publication."
      },
      {
        title: "Emerging Applications of Cloud Computing in Modern Education",
        note: "Demonstration publication, not a real publication."
      }
    ],
    achievements: [
      "Faculty Development Programme in Artificial Intelligence (sample achievement)",
      "Workshop on Advanced Python Programming (sample achievement)",
      "Coordinator of a Demonstration Technical Seminar (sample achievement)"
    ],
    email: "arun.kumar@example.com",
    phone: "+91 98765 43210",
    links: {
      linkedin: "https://www.linkedin.com/",
      scholar: "https://scholar.google.com/"
    }
  },

  // Applied to CSS variables at load time.
  theme: {
    primary: "#142D4E",
    secondary: "#FFFFFF",
    accent: "#0F9D9A",
    background: "#F5F7FA"
  }
};
