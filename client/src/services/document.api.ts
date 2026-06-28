import axios from "axios";
import { DocumentDTO } from "../types/document.types";

const API_URL = "http://localhost:5000/api/document";

export const fetchDocument = async (
  documentId: string
): Promise<DocumentDTO | null> => {
  const response = await axios.get<DocumentDTO | null>(
    `${API_URL}/${documentId}`
  );
  return response.data;
};

export const saveDocument = async (
  payload: DocumentDTO,
  config?: { signal?: AbortSignal }
): Promise<DocumentDTO> => {
  const response = await axios.post<DocumentDTO>(
    API_URL,
    payload,
    config
  );
  return response.data;
};