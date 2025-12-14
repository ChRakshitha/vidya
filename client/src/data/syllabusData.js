const syllabusData = {
  "Operating Systems": {
    subject: "Operating Systems",
    units: [
      {
        id: "UNIT I",
        title: "Operating Systems Overview and System Structures",
        topics: [
          {
            name: "Operating Systems Overview",
            subTopics: [
              "Operating system functions",
              "Operating system structure",
              "Operating systems operations",
              "Computing environments",
              "Open-Source Operating Systems",
            ],
          },
          {
            name: "System Structures",
            subTopics: [
              "Operating System Services",
              "User and Operating-System Interface",
              "System calls",
              "Types of System Calls",
              "System programs",
              "Operating system structure",
              "Operating system debugging",
              "System Boot",
            ],
          },
        ],
      },
      {
        id: "UNIT II",
        title: "Process Management",
        topics: [
          {
            name: "Process Concept",
            subTopics: [
              "Process scheduling",
              "Operations on processes",
              "Inter-process communication",
              "Communication in client server systems",
            ],
          },
          {
            name: "Multithreaded Programming",
            subTopics: [
              "Multithreading models",
              "Thread libraries",
              "Threading issues",
            ],
          },
          {
            name: "Process Scheduling",
            subTopics: [
              "Basic concepts",
              "Scheduling criteria",
              "Scheduling algorithms",
              "Multiple processor scheduling",
              "Thread scheduling",
            ],
          },
          {
            name: "Inter-process Communication",
            subTopics: [
              "Race conditions",
              "Critical Regions",
              "Mutual exclusion with busy waiting",
              "Sleep and wakeup",
              "Semaphores",
              "Mutexes",
              "Monitors",
              "Message passing",
              "Barriers",
              "Classical IPC Problems – Dining Philosophers, Readers and Writers",
            ],
          },
        ],
      },
      {
        id: "UNIT III",
        title: "Memory Management",
        topics: [
          {
            name: "Memory Management Strategies",
            subTopics: [
              "Swapping",
              "Contiguous memory allocation",
              "Paging",
              "Segmentation",
            ],
          },
          {
            name: "Virtual Memory",
            subTopics: [
              "Demand paging",
              "Copy-on-write",
              "Page replacement",
              "Frame allocation",
              "Thrashing",
              "Memory-mapped files",
              "Kernel memory allocation",
            ],
          },
        ],
      },
      {
        id: "UNIT IV",
        title: "Storage Management",
        topics: [
          {
            name: "Deadlocks",
            subTopics: [
              "Deadlock characterization",
              "Deadlock detection",
              "Deadlock recovery",
              "Deadlock avoidance",
              "Deadlock prevention",
            ],
          },
          {
            name: "File Systems",
            subTopics: [
              "Files",
              "Directories",
              "File system implementation",
              "File system management and optimization",
            ],
          },
          {
            name: "Secondary Storage",
            subTopics: [
              "Disk structure",
              "Disk scheduling",
              "RAID",
              "Stable storage",
            ],
          },
        ],
      },
      {
        id: "UNIT V",
        title: "Protection and Security",
        topics: [
          {
            name: "Protection",
            subTopics: [
              "Goals of protection",
              "Access matrix",
              "Access control",
              "Revocation of access rights",
            ],
          },
          {
            name: "Security",
            subTopics: [
              "Program threats",
              "System and network threats",
              "Cryptography",
              "Authentication",
              "Firewalls",
              "Computer security classification",
            ],
          },
        ],
      },
    ],
  },

  "Computer Networks": {
    subject: "Computer Networks",
    units: [
      {
        id: "UNIT I",
        title: "Introduction to Computer Networks",
        topics: [
          {
            name: "Basics",
            subTopics: [
              "Components of data communication",
              "Network topologies",
              "LAN, MAN, WAN",
              "OSI reference model",
              "TCP/IP reference model",
            ],
          },
        ],
      },
      {
        id: "UNIT II",
        title: "Physical Layer",
        topics: [
          {
            name: "Transmission and Multiplexing",
            subTopics: [
              "Guided and unguided media",
              "Bandwidth, throughput, latency",
              "FDM, WDM, TDM",
            ],
          },
        ],
      },
      {
        id: "UNIT III",
        title: "Data Link Layer",
        topics: [
          {
            name: "DLL Protocols",
            subTopics: [
              "Framing",
              "Error detection and correction",
              "CRC",
              "Sliding window protocols",
              "HDLC",
              "PPP",
            ],
          },
        ],
      },
      {
        id: "UNIT IV",
        title: "Network and Transport Layer",
        topics: [
          {
            name: "Routing and Transport",
            subTopics: [
              "Routing algorithms",
              "Distance vector routing",
              "UDP",
            ],
          },
        ],
      },
      {
        id: "UNIT V",
        title: "Application Layer",
        topics: [
          {
            name: "Web Protocols",
            subTopics: [
              "WWW",
              "HTTP architecture",
              "HTTP request and response",
            ],
          },
        ],
      },
    ],
  },

  "Data Base Management Systems": {
    subject: "Data Base Management Systems",
    units: [
      {
        id: "UNIT I",
        title: "Introduction to DBMS",
        topics: [
          {
            name: "Database Concepts",
            subTopics: [
              "Database system applications",
              "Database users",
              "Database system architecture",
              "Data models",
            ],
          },
        ],
      },
      {
        id: "UNIT II",
        title: "Relational Model",
        topics: [
          {
            name: "Relational Databases",
            subTopics: [
              "Relational algebra",
              "Relational calculus",
              "SQL",
            ],
          },
        ],
      },
      {
        id: "UNIT III",
        title: "Database Design",
        topics: [
          {
            name: "Design Concepts",
            subTopics: [
              "ER model",
              "Normalization",
              "Functional dependencies",
            ],
          },
        ],
      },
      {
        id: "UNIT IV",
        title: "Transaction Management",
        topics: [
          {
            name: "Transactions",
            subTopics: [
              "ACID properties",
              "Concurrency control",
              "Deadlocks",
            ],
          },
        ],
      },
      {
        id: "UNIT V",
        title: "Recovery and Security",
        topics: [
          {
            name: "Database Security",
            subTopics: [
              "Failure recovery",
              "Authorization",
              "Backup and recovery",
            ],
          },
        ],
      },
    ],
  },

  "Object Oriented Programming through Java": {
    subject: "Object Oriented Programming through Java",
    units: [
      {
        id: "UNIT I",
        title: "Object Oriented Concepts",
        topics: [
          {
            name: "Basics",
            subTopics: [
              "Classes and objects",
              "Encapsulation",
              "Inheritance",
              "Polymorphism",
            ],
          },
        ],
      },
      {
        id: "UNIT II",
        title: "Java Language Basics",
        topics: [
          {
            name: "Java Fundamentals",
            subTopics: [
              "Data types",
              "Control statements",
              "Arrays",
              "Strings",
            ],
          },
        ],
      },
      {
        id: "UNIT III",
        title: "Inheritance and Interfaces",
        topics: [
          {
            name: "Advanced OOP",
            subTopics: [
              "Inheritance",
              "Interfaces",
              "Packages",
            ],
          },
        ],
      },
      {
        id: "UNIT IV",
        title: "Exception Handling and Multithreading",
        topics: [
          {
            name: "Java Advanced Features",
            subTopics: [
              "Exception handling",
              "Multithreading",
              "Synchronization",
            ],
          },
        ],
      },
      {
        id: "UNIT V",
        title: "File Handling and GUI",
        topics: [
          {
            name: "I/O and GUI",
            subTopics: [
              "File handling",
              "AWT",
              "Swing",
            ],
          },
        ],
      },
    ],
  },

  "Data Structures": {
    subject: "Data Structures",
    units: [
      {
        id: "UNIT I",
        title: "Introduction",
        topics: [
          {
            name: "Basics",
            subTopics: [
              "Data types",
              "Abstract data types",
              "Algorithms",
            ],
          },
        ],
      },
      {
        id: "UNIT II",
        title: "Linear Data Structures",
        topics: [
          {
            name: "Arrays and Lists",
            subTopics: [
              "Arrays",
              "Stacks",
              "Queues",
              "Linked lists",
            ],
          },
        ],
      },
      {
        id: "UNIT III",
        title: "Trees",
        topics: [
          {
            name: "Tree Structures",
            subTopics: [
              "Binary trees",
              "Tree traversals",
              "Binary search trees",
            ],
          },
        ],
      },
      {
        id: "UNIT IV",
        title: "Graphs",
        topics: [
          {
            name: "Graph Algorithms",
            subTopics: [
              "Graph representations",
              "DFS",
              "BFS",
            ],
          },
        ],
      },
      {
        id: "UNIT V",
        title: "Sorting and Searching",
        topics: [
          {
            name: "Algorithms",
            subTopics: [
              "Sorting techniques",
              "Searching techniques",
            ],
          },
        ],
      },
    ],
  },

  "Artificial Intelligence and Machine Learning": {
    subject: "Artificial Intelligence and Machine Learning",
    units: [
      {
        id: "UNIT I",
        title: "Introduction",
        topics: [
          {
            name: "AI Basics",
            subTopics: [
              "Artificial Intelligence definition",
              "Intelligent agents",
              "Problem solving",
            ],
          },
        ],
      },
      {
        id: "UNIT II",
        title: "Machine Learning",
        topics: [
          {
            name: "Learning Techniques",
            subTopics: [
              "Supervised learning",
              "Unsupervised learning",
            ],
          },
        ],
      },
      {
        id: "UNIT III",
        title: "Neural Networks",
        topics: [
          {
            name: "ANN",
            subTopics: [
              "Perceptron",
              "Multilayer neural networks",
            ],
          },
        ],
      },
      {
        id: "UNIT IV",
        title: "Deep Learning",
        topics: [
          {
            name: "Deep Models",
            subTopics: [
              "CNN",
              "RNN",
            ],
          },
        ],
      },
      {
        id: "UNIT V",
        title: "Applications",
        topics: [
          {
            name: "AI Applications",
            subTopics: [
              "Natural language processing",
              "Computer vision",
            ],
          },
        ],
      },
    ],
  },
  "Software Engineering": {
    subject: "Software Engineering",
    units: [
      {
        id: "UNIT I",
        title: "Introduction to Software Engineering",
        topics: [
          {
            name: "Software Engineering Fundamentals",
            subTopics: [
              "Nature of software",
              "Software engineering definition",
              "Software process",
              "Software myths",
              "Generic process model",
            ],
          },
          {
            name: "Process Models",
            subTopics: [
              "Waterfall model",
              "Incremental model",
              "Evolutionary models",
              "Spiral model",
              "Agile development",
            ],
          },
        ],
      },
      {
        id: "UNIT II",
        title: "Requirements Engineering",
        topics: [
          {
            name: "Requirements Analysis",
            subTopics: [
              "Requirements engineering tasks",
              "Functional requirements",
              "Non-functional requirements",
              "Requirements elicitation",
              "Requirements specification",
            ],
          },
          {
            name: "System Modeling",
            subTopics: [
              "Use case diagrams",
              "Data flow diagrams",
              "Entity relationship diagrams",
              "UML diagrams",
            ],
          },
        ],
      },
      {
        id: "UNIT III",
        title: "Software Design",
        topics: [
          {
            name: "Design Concepts",
            subTopics: [
              "Design principles",
              "Cohesion and coupling",
              "Modularity",
              "Architectural design",
              "Component-level design",
            ],
          },
          {
            name: "Design Patterns",
            subTopics: [
              "Creational patterns",
              "Structural patterns",
              "Behavioral patterns",
            ],
          },
        ],
      },
      {
        id: "UNIT IV",
        title: "Software Testing",
        topics: [
          {
            name: "Testing Fundamentals",
            subTopics: [
              "Testing objectives",
              "Testing principles",
              "Test case design",
              "White box testing",
              "Black box testing",
            ],
          },
          {
            name: "Testing Strategies",
            subTopics: [
              "Unit testing",
              "Integration testing",
              "System testing",
              "Acceptance testing",
              "Regression testing",
            ],
          },
        ],
      },
      {
        id: "UNIT V",
        title: "Software Project Management",
        topics: [
          {
            name: "Project Planning",
            subTopics: [
              "Project estimation",
              "COCOMO model",
              "Function point analysis",
              "Risk management",
              "Project scheduling",
            ],
          },
          {
            name: "Quality Assurance",
            subTopics: [
              "Software quality",
              "Quality standards",
              "Software metrics",
              "Configuration management",
            ],
          },
        ],
      },
    ],
  },
};

export default syllabusData;