import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  Input,
  FormControl,
  FormLabel,
  FormHelperText,
  useDisclosure,
  Alert,
  AlertIcon,
  AlertDescription,
  Box,
  IconButton
} from '@chakra-ui/react';
import { FaKey, FaEye, FaEyeSlash } from 'react-icons/fa';
import apiConfig from '../../services/apiConfig';

const APIKeyConfig = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    // Load existing API key (masked)
    const existingKey = apiConfig.getAPIKey();
    if (existingKey) {
      setApiKey('*'.repeat(existingKey.length));
    }
  }, []);

  const handleSave = () => {
    if (!apiKey || apiKey.trim() === '') {
      setStatus({ type: 'error', message: 'Please enter an API key' });
      return;
    }

    if (!apiConfig.validateAPIKeyFormat(apiKey)) {
      setStatus({ type: 'error', message: 'Invalid API key format' });
      return;
    }

    const result = apiConfig.setAPIKey(apiKey);
    if (result.success) {
      setStatus({ type: 'success', message: result.message });
      setTimeout(() => {
        onClose();
        setStatus({ type: '', message: '' });
      }, 1500);
    } else {
      setStatus({ type: 'error', message: result.message });
    }
  };

  const handleClear = () => {
    const result = apiConfig.clearAPIKey();
    setApiKey('');
    setStatus({ type: 'success', message: result.message });
  };

  return (
    <>
      <Button
        leftIcon={<FaKey />}
        onClick={onOpen}
        colorScheme="teal"
        variant="outline"
        size="sm"
        className="mb-2"
      >
        {apiConfig.isConfigured() ? 'Update API Key' : 'Configure API Key'}
      </Button>

      <Modal isOpen={isOpen} onClose={onClose} size="md">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>API Key Configuration</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl>
              <FormLabel>OpenAI API Key</FormLabel>
              <Box position="relative">
                <Input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  pr="3rem"
                />
                <IconButton
                  aria-label={showKey ? 'Hide key' : 'Show key'}
                  icon={showKey ? <FaEyeSlash /> : <FaEye />}
                  size="sm"
                  position="absolute"
                  right="0.5rem"
                  top="50%"
                  transform="translateY(-50%)"
                  onClick={() => setShowKey(!showKey)}
                  variant="ghost"
                />
              </Box>
              <FormHelperText>
                Your API key is stored locally and never shared. Get your key from{' '}
                <a
                  href="https://platform.openai.com/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#319795', textDecoration: 'underline' }}
                >
                  OpenAI Platform
                </a>
              </FormHelperText>
            </FormControl>

            {status.message && (
              <Alert status={status.type} mt={4}>
                <AlertIcon />
                <AlertDescription>{status.message}</AlertDescription>
              </Alert>
            )}

            {apiConfig.isConfigured() && (
              <Alert status="info" mt={4}>
                <AlertIcon />
                <AlertDescription>
                  API key is configured. You can update it or clear it below.
                </AlertDescription>
              </Alert>
            )}
          </ModalBody>

          <ModalFooter>
            {apiConfig.isConfigured() && (
              <Button colorScheme="red" variant="ghost" mr={3} onClick={handleClear}>
                Clear Key
              </Button>
            )}
            <Button colorScheme="teal" mr={3} onClick={handleSave}>
              Save
            </Button>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default APIKeyConfig;

