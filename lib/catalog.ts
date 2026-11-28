import type { Product } from "./types";

// Demonstration catalogue. Replace these records with verified owner data before launch.
export const demoProducts: Product[] = [
  {
    slug: "line-follower",
    name: "Line Follower Kit",
    tagline: "Track the line. Learn the logic.",
    description:
      "A complete starter build that follows a black line on a white track. Sensors, controller and chassis arrive matched, so the first session ends with a robot that actually moves.",
    price: 2499,
    image: "/art/line-follower",
    featured: true,
    level: "Beginner",
    components: [
      "Arduino-compatible control board",
      "2 × infrared line sensor modules",
      "Acrylic chassis with wheel mounts",
      "2 × geared DC motors and wheels",
      "Motor driver module",
      "Rechargeable battery pack and holder",
      "Jumper wires and mounting hardware",
      "Printed assembly guide",
    ],
    specs: [
      { label: "Build time", value: "2–3 hours" },
      { label: "Skill level", value: "Beginner" },
      { label: "Power", value: "Rechargeable pack" },
      { label: "What you learn", value: "Sensing, thresholds, motor control" },
    ],
    sort_order: 1,
  },
  {
    slug: "rover-scout",
    name: "Rover Scout Kit",
    tagline: "Four wheels. One clear mission.",
    description:
      "A stable four-wheel platform with a camera bracket for mapping and observation projects. Built for learners who are ready to go beyond the first line track.",
    price: 4299,
    image: "/art/rover-scout",
    featured: false,
    level: "Intermediate",
    components: [
      "Four-wheel acrylic chassis",
      "4 × geared DC motors",
      "Motor driver module",
      "Control board with sensor shield",
      "Camera module and bracket",
      "Battery pack and wiring set",
      "Mounting hardware",
      "Project guide",
    ],
    specs: [
      { label: "Build time", value: "4–5 hours" },
      { label: "Skill level", value: "Intermediate" },
      { label: "Drive", value: "4-wheel differential" },
      { label: "What you learn", value: "Chassis design, motor control, imaging" },
    ],
    sort_order: 2,
  },
  {
    slug: "robot-arm",
    name: "Robot Arm Kit",
    tagline: "Three joints. Precise little movements.",
    description:
      "A compact desktop arm with a working gripper. Assemble the mechanics, then programme pick-and-place routines in small, understandable steps.",
    price: 6499,
    image: "/art/robot-arm",
    featured: false,
    level: "Intermediate",
    components: [
      "Three-joint arm frame",
      "4 × servo motors",
      "Servo driver board",
      "Control board",
      "Two-finger gripper",
      "Round mounting base",
      "Power supply and wiring",
      "Assembly and programming guide",
    ],
    specs: [
      { label: "Build time", value: "6–8 hours" },
      { label: "Skill level", value: "Intermediate" },
      { label: "Motion", value: "3 joints + gripper" },
      { label: "What you learn", value: "Kinematics, servos, sequencing" },
    ],
    sort_order: 3,
  },
  {
    slug: "obstacle-avoider",
    name: "Obstacle Avoider Kit",
    tagline: "See the wall. Choose a turn.",
    description:
      "A small autonomous robot that detects obstacles and steers around them. The sensor logic is simple enough to explain and satisfying to watch.",
    price: 2999,
    image: "/art/obstacle-avoider",
    featured: false,
    level: "Beginner",
    components: [
      "Ultrasonic distance sensor",
      "Control board",
      "2-wheel acrylic chassis",
      "2 × geared DC motors and wheels",
      "Motor driver module",
      "Battery holder and wiring",
      "Mounting hardware",
      "Project guide",
    ],
    specs: [
      { label: "Build time", value: "2–3 hours" },
      { label: "Skill level", value: "Beginner" },
      { label: "Sensing", value: "Ultrasonic distance" },
      { label: "What you learn", value: "Distance reading, decision logic" },
    ],
    sort_order: 4,
  },
  {
    slug: "iot-home-bot",
    name: "IoT Home Bot Kit",
    tagline: "A tiny robot with a wireless brain.",
    description:
      "A compact wheeled build that brings wireless control and sensor readings together. A good next project after the basic sensor kits.",
    price: 3799,
    image: "/art/iot-home-bot",
    featured: false,
    level: "Intermediate",
    components: [
      "Wireless control board",
      "2-wheel chassis and motors",
      "Motor driver module",
      "Temperature and light sensors",
      "Relay module",
      "Battery pack and wiring",
      "Mounting hardware",
      "Project guide",
    ],
    specs: [
      { label: "Build time", value: "4–6 hours" },
      { label: "Skill level", value: "Intermediate" },
      { label: "Connectivity", value: "Wireless control" },
      { label: "What you learn", value: "Telemetry, relays, sensor fusion" },
    ],
    sort_order: 5,
  },
];

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
