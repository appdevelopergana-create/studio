"use client";

import { useState, useCallback, useEffect } from "react";
import useLocalStorage from "@/hooks/use-local-storage";
import { useToast } from "@/hooks/use-toast";
import type { Contact } from "@/lib/types";
import Header from "@/components/layout/header";
import SosButton from "@/components/sos-button";
import ContactManager from "@/components/contact-manager";
import SettingsPanel from "@/components/settings-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Settings } from "lucide-react";

export default function Home() {
  const [contacts, setContacts] = useLocalStorage<Contact[]>("emergency-contacts", []);
  const [threshold, setThreshold] = useState(0.85);
  const [isSosLoading, setIsSosLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Request location permission on app load
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => {
          // Permission granted, do nothing
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            toast({
              variant: "destructive",
              title: "Location Permission Denied",
              description: "Please enable location services for emergency alerts.",
              duration: 5000,
            });
          }
        }
      );
    }
  }, [toast]);

  const handleSos = useCallback((isAutomated: boolean = false) => {
    setIsSosLoading(true);

    const title = isAutomated ? "Automated SOS Triggered" : "Manual SOS Activated";
    const messagePrefix = isAutomated
      ? "An accident may have been detected. This is an automated alert."
      : "I'm in danger, please help me.";

    if (contacts.length === 0) {
      toast({
        variant: "destructive",
        title: "No Emergency Contacts",
        description: "Please add at least one emergency contact before activating SOS.",
      });
      setIsSosLoading(false);
      return;
    }

    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Geolocation Not Supported",
        description: "Your browser does not support location services.",
      });
      setIsSosLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const locationUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
        const message = `${messagePrefix} This is my current location: ${locationUrl}`;

        contacts.forEach((contact) => {
          const whatsappUrl = `https://wa.me/${contact.phone}?text=${encodeURIComponent(message)}`;
          window.open(whatsappUrl, '_blank');
        });
        
        toast({
          title: title,
          description: "Sending SOS alerts to your emergency contacts via WhatsApp.",
        });

        setIsSosLoading(false);
      },
      (error) => {
        toast({
          variant: "destructive",
          title: "Could Not Get Location",
          description: `${error.message}. Please ensure location services are enabled and permissions are granted.`,
        });
        setIsSosLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [contacts, toast]);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-grow flex flex-col items-center p-4 md:p-6">
        <div className="w-full max-w-md mx-auto flex flex-col gap-6">
          <SosButton onSos={() => handleSos(false)} isLoading={isSosLoading} />
          
          <Tabs defaultValue="contacts" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="contacts"><Users className="mr-2" />Contacts</TabsTrigger>
              <TabsTrigger value="settings"><Settings className="mr-2" />Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="contacts">
              <ContactManager contacts={contacts} setContacts={setContacts} />
            </TabsContent>
            <TabsContent value="settings">
              <SettingsPanel 
                threshold={threshold}
                onThresholdChange={setThreshold}
                onAutomatedSos={() => handleSos(true)}
              />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
