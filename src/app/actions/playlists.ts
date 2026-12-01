"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { auth } from "@/app/lib/auth";
import {
  createPlaylist,
  deletePlaylist,
  PlaylistNameConflictError,
  renamePlaylist,
} from "@/app/lib/data-access/playlists";
import {
  playlistIdSchema,
  playlistNameSchema,
} from "@/app/lib/schemas/playlists";
import type { PlaylistActionState } from "@/app/lib/schemas/playlists";

const initialError: PlaylistActionState = {
  status: "error",
  message: "Dados inválidos.",
};

function readFormString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function getAuthenticatedUserId() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session?.user.id ?? null;
}

function getName(formData: FormData) {
  return playlistNameSchema.safeParse({
    name: readFormString(formData, "name"),
  });
}

function getPlaylistId(formData: FormData) {
  return playlistIdSchema.safeParse(
    readFormString(formData, "playlistId")
  );
}

function duplicateNameResult(): PlaylistActionState {
  return {
    status: "error",
    message: "Você já possui uma playlist com esse nome.",
  };
}

export async function createPlaylistAction(
  _previousState: PlaylistActionState,
  formData: FormData
): Promise<PlaylistActionState> {
  const userId = await getAuthenticatedUserId();

  if (!userId) {
    return {
      status: "error",
      message: "Entre na sua conta para criar playlists.",
    };
  }

  const name = getName(formData);
  if (!name.success) {
    return {
      status: "error",
      message: name.error.issues[0]?.message ?? initialError.message,
    };
  }

  try {
    await createPlaylist(userId, name.data.name);
  } catch (error) {
    if (error instanceof PlaylistNameConflictError) {
      return duplicateNameResult();
    }

    throw error;
  }

  revalidatePath("/biblioteca");
  return {
    status: "success",
    message: "Playlist criada.",
  };
}

export async function renamePlaylistAction(
  _previousState: PlaylistActionState,
  formData: FormData
): Promise<PlaylistActionState> {
  const userId = await getAuthenticatedUserId();

  if (!userId) {
    return {
      status: "error",
      message: "Entre na sua conta para renomear playlists.",
    };
  }

  const playlistId = getPlaylistId(formData);
  const name = getName(formData);

  if (!playlistId.success || !name.success) {
    return {
      status: "error",
      message:
        (!playlistId.success && playlistId.error.issues[0]?.message) ||
        (!name.success && name.error.issues[0]?.message) ||
        initialError.message,
    };
  }

  let updated;

  try {
    updated = await renamePlaylist(
      userId,
      playlistId.data,
      name.data.name
    );
  } catch (error) {
    if (error instanceof PlaylistNameConflictError) {
      return duplicateNameResult();
    }

    throw error;
  }

  if (!updated) {
    return {
      status: "error",
      message: "Playlist não encontrada.",
    };
  }

  revalidatePath("/biblioteca");
  return {
    status: "success",
    message: "Playlist renomeada.",
  };
}

export async function deletePlaylistAction(
  _previousState: PlaylistActionState,
  formData: FormData
): Promise<PlaylistActionState> {
  const userId = await getAuthenticatedUserId();

  if (!userId) {
    return {
      status: "error",
      message: "Entre na sua conta para apagar playlists.",
    };
  }

  const playlistId = getPlaylistId(formData);
  if (!playlistId.success) {
    return {
      status: "error",
      message: playlistId.error.issues[0]?.message ?? initialError.message,
    };
  }

  const deleted = await deletePlaylist(userId, playlistId.data);
  if (!deleted) {
    return {
      status: "error",
      message: "Playlist não encontrada.",
    };
  }

  revalidatePath("/biblioteca");
  return {
    status: "success",
    message: "Playlist apagada.",
  };
}
