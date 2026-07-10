import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import profileRouter from "./profile";
import bandsRouter from "./bands";
import gigsRouter from "./gigs";
import songsRouter from "./songs";
import setlistsRouter from "./setlists";
import calendarRouter from "./calendar";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(profileRouter);
router.use(bandsRouter);
router.use(gigsRouter);
router.use(songsRouter);
router.use(setlistsRouter);
router.use(calendarRouter);

export default router;
