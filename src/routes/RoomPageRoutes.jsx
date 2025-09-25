import BlogPageLayout from "../layouts/client/BlogPageLayout";
import MeetingPage from "../pages/user/MeetingPage";
import PublicRoom from "../pages/user/PublicRoom";

const RoomPageRoutes = [
  {
    path: "/room",
    element: <BlogPageLayout />,
    children: [
      {
        path: "",
        element: <PublicRoom />,
      },
      {
        path: ":roomId",
        element: <MeetingPage />,
      },
    ],
  },
];

export default RoomPageRoutes;
