// Sample data
const tagsToReview = [
    {
        tag: "apple",
        link: "https://studiox.com",
        discoveryDate: "2/14/2025",
        count: "4/0",
        redirected: ""
    },
    {
        tag: "orange",
        link: "https://studiox.com",
        discoveryDate: "8/3/2025",
        count: "3/1",
        redirected: ""
    },
    {
        tag: "banana",
        link: "https://studiox.com",
        discoveryDate: "11/19/2025",
        count: "3/1",
        redirected: ""
    },
    {
        tag: "avocado",
        link: "https://studiox.com",
        discoveryDate: "4/27/2025",
        count: "3/7",
        redirected: ""
    },
    {
        tag: "1993 Jeep Cherokee Country",
        link: "https://studiox.com",
        discoveryDate: "1/9/2025",
        count: "100/0",
        redirected: ""
    },
    {
        tag: "wp-admin",
        link: "https://studiox.com",
        discoveryDate: "6/21/2025",
        count: "25/0",
        redirected: ""
    },
    {
        tag: "pear",
        link: "https://studiox.com",
        discoveryDate: "9/12/2025",
        count: "3/0",
        redirected: ""
    },
    {
        tag: "peach",
        link: "https://studiox.com",
        discoveryDate: "3/5/2025",
        count: "2/1",
        redirected: ""
    },
    {
        tag: "grape",
        link: "https://studiox.com",
        discoveryDate: "12/2/2025",
        count: "4/0",
        redirected: ""
    },
    {
        tag: "mango",
        link: "https://studiox.com",
        discoveryDate: "5/16/2025",
        count: "2/0",
        redirected: ""
    },
    {
        tag: "pineapple",
        link: "https://studiox.com",
        discoveryDate: "10/7/2025",
        count: "3/1",
        redirected: ""
    },
    {
        tag: "1993 Jeep Cherokee Sport",
        link: "https://studiox.com",
        discoveryDate: "7/30/2025",
        count: "12/0",
        redirected: ""
    },
    {
        tag: "Jeep Cherokee",
        link: "https://studiox.com",
        discoveryDate: "2/28/2025",
        count: "8/0",
        redirected: ""
    },
    {
        tag: "wp-login",
        link: "https://studiox.com",
        discoveryDate: "8/25/2025",
        count: "10/0",
        redirected: ""
    },
    {
        tag: "WordPress",
        link: "https://studiox.com",
        discoveryDate: "4/11/2025",
        count: "6/0",
        redirected: ""
    }
];
const tagsValidated = [
    {
        tag: "bread",
        link: "https://studiox.com",
        discoveryDate: "1/23/2025",
        count: "3/7",
        redirected: ""
    },
    {
        tag: "cheese",
        link: "https://studiox.com",
        discoveryDate: "9/6/2025",
        count: "1/6",
        redirected: ""
    },
    {
        tag: "Red Chile",
        link: "https://studiox.com",
        discoveryDate: "5/2/2025",
        count: "3/4",
        redirected: ""
    },
    {
        tag: "quesadilla",
        link: "https://studiox.com",
        discoveryDate: "11/28/2025",
        count: "3/10",
        redirected: ""
    }
];
const tagsUntagged = [
    {
        tag: "femur",
        link: "https://studiox.com",
        discoveryDate: "3/18/2025",
        count: "5/0",
        redirected: ""
    },
    {
        tag: "pizza computer",
        link: "https://studiox.com",
        discoveryDate: "7/4/2025",
        count: "1/0",
        redirected: ""
    },
    {
        tag: "2000 Jeep Cherokee Sport",
        link: "https://studiox.com",
        discoveryDate: "12/16/2025",
        count: "20/0",
        redirected: ""
    },
    {
        tag: "3D printer",
        link: "https://studiox.com",
        discoveryDate: "6/8/2025",
        count: "5/0",
        redirected: ""
    }
];
const tagsBad = [
    {
        tag: "root",
        link: "https://studiox.com",
        discoveryDate: "10/20/2025",
        count: "9/0",
        redirected: ""
    },
    {
        tag: "admin",
        link: "https://studiox.com",
        discoveryDate: "2/6/2025",
        count: "5/0",
        redirected: ""
    },
    {
        tag: "let me in!!!",
        link: "https://studiox.com",
        discoveryDate: "8/17/2025",
        count: "1/0",
        redirected: ""
    },
    {
        tag: "php",
        link: "https://studiox.com",
        discoveryDate: "4/29/2025",
        count: "26/0",
        redirected: ""
    },
    {
        tag: "adminDashboard",
        link: "https://studiox.com",
        discoveryDate: "11/3/2025",
        count: "14/0",
        redirected: ""
    }
];
const tagsRedirected = [
    {
        tag: "pan",
        link: "https://studiox.com",
        discoveryDate: "1/31/2025",
        count: "4/0",
        redirected: "L.whole-wheat-loaf"
    },
    {
        tag: "queso",
        link: "https://studiox.com",
        discoveryDate: "6/13/2025",
        count: "3/0",
        redirected: "C.Cheese-quesadilla"
    },
    {
        tag: "chile colorado",
        link: "https://studiox.com",
        discoveryDate: "9/24/2025",
        count: "2/0",
        redirected: "L.Red-Chile"
    },
    {
        tag: "frijoloes",
        link: "https://studiox.com",
        discoveryDate: "3/9/2025",
        count: "11/0",
        redirected: "L.Three-Bean-soup"
    }
];