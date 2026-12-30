"use client";

import { createContext } from "react";

/** The id a dialog is labelled by: its header puts it on the title. */
export const DialogTitleContext = createContext<string | undefined>(undefined);
