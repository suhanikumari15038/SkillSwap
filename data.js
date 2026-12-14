// Fictional demo data. Every member starts with 10 credits.
const INITIAL_DATA = {
  members: [
    {id:"aarav",name:"Aarav Mehta",credits:10},
    {id:"priya",name:"Priya Sharma",credits:10},
    {id:"rahul",name:"Rahul Verma",credits:10},
    {id:"ananya",name:"Ananya Singh",credits:10}
  ],
  offers: [
    {id:"o1",title:"HTML & CSS Foundations",mentorId:"aarav",category:"Coding",level:"Beginner",duration:60,cost:3,rating:4.8,ratings:4,slots:[]},
    {id:"o2",title:"Python Problem Solving",mentorId:"priya",category:"Coding",level:"Beginner",duration:60,cost:4,rating:4.9,ratings:8,slots:[]},
    {id:"o3",title:"Figma UI Design Basics",mentorId:"ananya",category:"Design",level:"Beginner",duration:30,cost:2,rating:4.7,ratings:6,slots:[]},
    {id:"o4",title:"Spoken English Practice",mentorId:"rahul",category:"Language",level:"Intermediate",duration:30,cost:2,rating:4.6,ratings:5,slots:[]},
    {id:"o5",title:"Java OOP Concepts",mentorId:"aarav",category:"Coding",level:"Intermediate",duration:60,cost:5,rating:4.9,ratings:7,slots:[]},
    {id:"o6",title:"Canva Social Media Design",mentorId:"ananya",category:"Design",level:"Beginner",duration:30,cost:1,rating:4.5,ratings:3,slots:[]},
    {id:"o7",title:"Excel for Beginners",mentorId:"priya",category:"Business",level:"Beginner",duration:60,cost:3,rating:4.8,ratings:9,slots:[]},
    {id:"o8",title:"Guitar Chords & Rhythm",mentorId:"rahul",category:"Music",level:"Beginner",duration:30,cost:2,rating:4.7,ratings:4,slots:[]},
    {id:"o9",title:"Data Structures Intro",mentorId:"aarav",category:"Coding",level:"Advanced",duration:60,cost:5,rating:4.8,ratings:5,slots:[]},
    {id:"o10",title:"Resume & Interview Prep",mentorId:"priya",category:"Business",level:"Intermediate",duration:30,cost:3,rating:4.6,ratings:6,slots:[]},
    {id:"o11",title:"French Conversation",mentorId:"rahul",category:"Language",level:"Beginner",duration:30,cost:2,rating:4.4,ratings:2,slots:[]},
    {id:"o12",title:"Calculus Made Simple",mentorId:"ananya",category:"Academics",level:"Intermediate",duration:60,cost:4,rating:4.9,ratings:10,slots:[]}
  ],
  bookings: [],
  ledger: []
};